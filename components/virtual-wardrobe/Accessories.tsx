"use client";

import React, { Suspense, useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { SkeletonUtils } from "three-stdlib";
import {
  ACCESSORY_ASSET_CONFIG,
  type AccessoryAssetSpec,
  type BridalAccessoryKey,
} from "@/data/bridal-collections";
import type { AvatarRigInfo } from "./Avatar";

export interface AccessoriesProps {
  /** Active accessory toggle map. */
  selection: Record<BridalAccessoryKey, boolean>;
  /** Accessory keys compatible with the currently selected bridal dress. */
  compatibleAccessories: BridalAccessoryKey[];
  /** Live rig & bone sockets exported by `<Avatar onRigReady={...} />`. */
  avatarRig: AvatarRigInfo | null;
  dracoDecoderPath?: string | boolean;
  useMeshopt?: boolean;
  onAccessoryError?: (key: BridalAccessoryKey, error: unknown) => void;
}

function normalizeBoneName(name: string): string {
  return name
    .replace(/^mixamorig[:_]?/i, "")
    .replace(/^CC_Base_/i, "")
    .replace(/^MM_/i, "")
    .trim()
    .toLowerCase();
}

class AccessoryErrorBoundary extends React.Component<
  {
    accessoryKey: BridalAccessoryKey;
    onError?: (key: BridalAccessoryKey, error: unknown) => void;
    children: React.ReactNode;
  },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    this.props.onError?.(this.props.accessoryKey, error);
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

function AccessoryMesh({
  spec,
  avatarRig,
  dracoDecoderPath,
  useMeshopt,
}: {
  spec: AccessoryAssetSpec;
  avatarRig: AvatarRigInfo | null;
  dracoDecoderPath: string | boolean;
  useMeshopt: boolean;
}) {
  const { scene } = useGLTF(spec.url, dracoDecoderPath, useMeshopt);
  const clone = useMemo(() => SkeletonUtils.clone(scene) as THREE.Group, [scene]);

  useEffect(() => {
    const clonedMaterials: THREE.Material[] = [];
    let hasSkinnedBinding = false;

    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;

        const sourceMats = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];

        const nextMats = sourceMats.map((mat) => {
          if (!mat) return mat;
          const cloned = mat.clone();
          clonedMaterials.push(cloned);
          if (cloned instanceof THREE.MeshStandardMaterial) {
            if (cloned.map) {
              cloned.map.colorSpace = THREE.SRGBColorSpace;
            }
            if (spec.key === "veil") {
              cloned.side = THREE.DoubleSide;
            }
            cloned.needsUpdate = true;
          }
          return cloned;
        });

        mesh.material = Array.isArray(mesh.material) ? nextMats : nextMats[0];
      }

      if ((obj as THREE.SkinnedMesh).isSkinnedMesh && avatarRig) {
        const skinned = obj as THREE.SkinnedMesh;
        const srcSkeleton = skinned.skeleton;
        if (srcSkeleton) {
          const mappedBones: THREE.Bone[] = [];
          let matched = 0;
          for (const srcBone of srcSkeleton.bones) {
            const match =
              avatarRig.bonesByName.get(srcBone.name) ??
              avatarRig.bonesByName.get(normalizeBoneName(srcBone.name));
            if (match) {
              mappedBones.push(match);
              matched += 1;
            } else {
              mappedBones.push(srcBone);
            }
          }
          if (matched > 0) {
            skinned.bind(
              new THREE.Skeleton(mappedBones, srcSkeleton.boneInverses),
              skinned.bindMatrix
            );
            hasSkinnedBinding = true;
          }
        }
      }
    });

    const anchorNode = !hasSkinnedBinding
      ? avatarRig?.attachmentNodes[spec.attachmentBone] ?? null
      : null;

    if (anchorNode) {
      anchorNode.add(clone);
    }

    return () => {
      if (anchorNode) {
        anchorNode.remove(clone);
      }
      for (const mat of clonedMaterials) {
        mat.dispose();
      }
    };
  }, [avatarRig, clone, spec.attachmentBone, spec.key]);

  // Skinned accessories render in world/root space bound to Avatar bones;
  // rigid socketed accessories are attached directly to `anchorNode`.
  const anchorNode = avatarRig?.attachmentNodes[spec.attachmentBone];
  const isAttachedToBone = Boolean(anchorNode) && !hasSkinnedMeshes(clone);

  if (isAttachedToBone) {
    return null;
  }

  return (
    <group
      name={`MM_Accessory_${spec.key}`}
      scale={avatarRig?.heightScale ?? 1}
    >
      <primitive object={clone} />
    </group>
  );
}

function hasSkinnedMeshes(group: THREE.Object3D): boolean {
  let found = false;
  group.traverse((obj) => {
    if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
      found = true;
    }
  });
  return found;
}

/**
 * Modular Bridal Accessories Loader.
 *
 * Independently loads and removes compatible 3D jewellery, veil, waist belt,
 * and bridal footwear GLBs from `public/3d/accessories/*.glb` and attaches them
 * to the Avatar's live skeleton / attachment sockets. Never substitutes spheres
 * or torus primitives when GLBs are absent.
 */
export function Accessories({
  selection,
  compatibleAccessories,
  avatarRig,
  dracoDecoderPath = true,
  useMeshopt = true,
  onAccessoryError,
}: AccessoriesProps) {
  return (
    <group name="MM_AccessoriesGroup">
      {compatibleAccessories.map((key) => {
        if (!selection[key]) return null;
        const spec = ACCESSORY_ASSET_CONFIG[key];
        if (!spec || !spec.assetsAvailable || !spec.url) return null;

        return (
          <AccessoryErrorBoundary
            key={key}
            accessoryKey={key}
            onError={onAccessoryError}
          >
            <Suspense fallback={null}>
              <AccessoryMesh
                spec={spec}
                avatarRig={avatarRig}
                dracoDecoderPath={dracoDecoderPath}
                useMeshopt={useMeshopt}
              />
            </Suspense>
          </AccessoryErrorBoundary>
        );
      })}
    </group>
  );
}

export default Accessories;
