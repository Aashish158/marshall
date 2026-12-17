"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { useAnimations, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { SkeletonUtils } from "three-stdlib";
import {
  AVATAR_ASSET_CONFIG,
  type AvatarAnimationState,
  type AvatarAssetSpec,
  type AvatarBoneRole,
} from "@/data/bridal-collections";

export interface AvatarRigInfo {
  root: THREE.Group;
  skeleton: THREE.Skeleton | null;
  /** Map of exact bone name (and normalized lowercase name) -> live Bone. */
  bonesByName: Map<string, THREE.Bone>;
  /** Resolved semantic attachment anchors for garments & accessories. */
  attachmentNodes: Partial<Record<AvatarBoneRole, THREE.Object3D>>;
  /** World-space scale applied to match customer height. */
  heightScale: number;
}

export interface AvatarProps {
  /** Override default `AVATAR_ASSET_CONFIG` if needed. */
  spec?: AvatarAssetSpec;
  /** Customer height in centimetres (scales relative to 165 cm baseline). */
  heightCm?: number;
  /** Subtle skin melanin tint hex; preserves authored PBR normal/roughness maps. */
  skinTintHex?: string;
  /** High-level character animation state synchronized with outfit transitions. */
  animationState?: AvatarAnimationState;
  /** Optional Draco decoder CDN/local path when loading Draco-compressed GLBs. */
  dracoDecoderPath?: string | boolean;
  /** Enable Meshopt compression decoding for optimized GLBs. */
  useMeshopt?: boolean;
  /** Fired once the avatar skeleton & attachment nodes are resolved. */
  onRigReady?: (rig: AvatarRigInfo) => void;
  /** Fired if any required GLB fails to fetch or parse. */
  onLoadError?: (error: unknown) => void;
}

function normalizeBoneName(name: string): string {
  return name
    .replace(/^mixamorig[:_]?/i, "")
    .replace(/^CC_Base_/i, "")
    .replace(/^MM_/i, "")
    .trim()
    .toLowerCase();
}

function isSkinMaterial(material: THREE.Material, meshName: string): boolean {
  const matName = material.name.toLowerCase();
  const objName = meshName.toLowerCase();
  const keywords = ["skin", "face", "head", "body", "arm", "hand", "leg", "torso"];
  const exclude = ["eye", "lash", "brow", "hair", "teeth", "nail", "lip"];
  if (exclude.some((term) => matName.includes(term) || objName.includes(term))) {
    return false;
  }
  return keywords.some(
    (term) => matName.includes(term) || objName.includes(term)
  );
}

function configureModelMaterialsAndShadows(
  root: THREE.Object3D,
  skinTintHex?: string
): {
  skeleton: THREE.Skeleton | null;
  bonesByName: Map<string, THREE.Bone>;
  clonedMaterials: THREE.Material[];
} {
  let primarySkeleton: THREE.Skeleton | null = null;
  const bonesByName = new Map<string, THREE.Bone>();
  const clonedMaterials: THREE.Material[] = [];
  const tintColor = skinTintHex ? new THREE.Color(skinTintHex) : null;

  root.traverse((obj) => {
    if ((obj as THREE.Bone).isBone) {
      const bone = obj as THREE.Bone;
      bonesByName.set(bone.name, bone);
      bonesByName.set(normalizeBoneName(bone.name), bone);
    }

    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;

      if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) {
        const skinned = mesh as THREE.SkinnedMesh;
        if (!primarySkeleton && skinned.skeleton) {
          primarySkeleton = skinned.skeleton;
        }
        for (const bone of skinned.skeleton?.bones ?? []) {
          bonesByName.set(bone.name, bone);
          bonesByName.set(normalizeBoneName(bone.name), bone);
        }
      }

      const sourceMaterials = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];

      const nextMaterials = sourceMaterials.map((mat) => {
        if (!mat) return mat;
        const cloned = mat.clone();
        clonedMaterials.push(cloned);

        if (cloned instanceof THREE.MeshStandardMaterial) {
          if (cloned.map) {
            cloned.map.colorSpace = THREE.SRGBColorSpace;
          }
          if (cloned.emissiveMap) {
            cloned.emissiveMap.colorSpace = THREE.SRGBColorSpace;
          }
          if (!(cloned.userData.__mmBaseColor instanceof THREE.Color)) {
            cloned.userData.__mmBaseColor = cloned.color.clone();
          }
          if (tintColor && isSkinMaterial(cloned, mesh.name)) {
            // Modulate from authored base colour so repeated tint changes never compound
            cloned.color
              .copy(cloned.userData.__mmBaseColor as THREE.Color)
              .lerp(tintColor, 0.35);
          }
          cloned.needsUpdate = true;
        }
        return cloned;
      });

      mesh.material = Array.isArray(mesh.material)
        ? nextMaterials
        : nextMaterials[0];
    }
  });

  return { skeleton: primarySkeleton, bonesByName, clonedMaterials };
}

function resolveAttachmentNodes(
  root: THREE.Object3D,
  bonesByName: Map<string, THREE.Bone>,
  candidates: Record<AvatarBoneRole, string[]>
): Partial<Record<AvatarBoneRole, THREE.Object3D>> {
  const resolved: Partial<Record<AvatarBoneRole, THREE.Object3D>> = {};

  (Object.keys(candidates) as AvatarBoneRole[]).forEach((role) => {
    for (const candidate of candidates[role]) {
      const boneMatch =
        bonesByName.get(candidate) ??
        bonesByName.get(normalizeBoneName(candidate));
      if (boneMatch) {
        resolved[role] = boneMatch;
        return;
      }
      const nodeMatch = root.getObjectByName(candidate);
      if (nodeMatch) {
        resolved[role] = nodeMatch;
        return;
      }
    }
  });

  return resolved;
}

class AvatarAssetErrorBoundary extends React.Component<
  {
    onError?: (error: unknown) => void;
    children: React.ReactNode;
  },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    this.props.onError?.(error);
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

/**
 * Loads an optional external hair GLB (`public/3d/avatar/hair.glb`) and parents
 * it directly onto the avatar's `head` bone so hair follows head and neck motion.
 */
function ExternalHairAttachment({
  hairUrl,
  headNode,
  dracoDecoderPath,
  useMeshopt,
}: {
  hairUrl: string;
  headNode: THREE.Object3D;
  dracoDecoderPath: string | boolean;
  useMeshopt: boolean;
}) {
  const { scene } = useGLTF(hairUrl, dracoDecoderPath, useMeshopt);
  const hairClone = useMemo(() => SkeletonUtils.clone(scene), [scene]);

  useEffect(() => {
    hairClone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const mats = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];
        for (const mat of mats) {
          if (mat instanceof THREE.MeshStandardMaterial) {
            mat.alphaTest = Math.max(mat.alphaTest, 0.25);
            mat.side = THREE.DoubleSide;
          }
        }
      }
    });

    headNode.add(hairClone);
    return () => {
      headNode.remove(hairClone);
    };
  }, [hairClone, headNode]);

  return null;
}

/**
 * Loads an optional external animation clip GLB (`public/3d/avatar/animations/*.glb`)
 * and binds it onto the avatar's live `AnimationMixer`.
 */
function ExternalAnimationClipTrack({
  url,
  targetRoot,
  mixer,
  clipName,
  active,
  loopOnce,
  dracoDecoderPath,
  useMeshopt,
}: {
  url: string;
  targetRoot: THREE.Object3D;
  mixer: THREE.AnimationMixer;
  clipName: string;
  active: boolean;
  loopOnce: boolean;
  dracoDecoderPath: string | boolean;
  useMeshopt: boolean;
}) {
  const { animations } = useGLTF(url, dracoDecoderPath, useMeshopt);
  const actionRef = useRef<THREE.AnimationAction | null>(null);

  useEffect(() => {
    const clip =
      animations.find((c) => c.name === clipName) ?? animations[0] ?? null;
    if (!clip) return;

    const action = mixer.clipAction(clip, targetRoot);
    action.setLoop(
      loopOnce ? THREE.LoopOnce : THREE.LoopRepeat,
      loopOnce ? 1 : Infinity
    );
    action.clampWhenFinished = loopOnce;
    actionRef.current = action;

    return () => {
      action.stop();
      mixer.uncacheAction(clip, targetRoot);
      actionRef.current = null;
    };
  }, [animations, clipName, loopOnce, mixer, targetRoot]);

  useEffect(() => {
    const action = actionRef.current;
    if (!action) return;
    if (active) {
      action.reset().fadeIn(0.3).play();
    } else {
      action.fadeOut(0.25);
    }
  }, [active]);

  return null;
}

function AvatarModel({
  spec,
  heightCm,
  skinTintHex,
  animationState,
  dracoDecoderPath,
  useMeshopt,
  onRigReady,
  onLoadError,
}: Required<
  Pick<
    AvatarProps,
    | "spec"
    | "heightCm"
    | "animationState"
    | "dracoDecoderPath"
    | "useMeshopt"
  >
> &
  Pick<AvatarProps, "skinTintHex" | "onRigReady" | "onLoadError">) {
  const { scene, animations } = useGLTF(
    spec.modelUrl,
    dracoDecoderPath,
    useMeshopt
  );
  const model = useMemo(() => SkeletonUtils.clone(scene) as THREE.Group, [scene]);
  const { actions, mixer } = useAnimations(animations, model);
  const [headNode, setHeadNode] = React.useState<THREE.Object3D | null>(null);

  const heightScale = heightCm / spec.baselineHeightMeters / 100;

  // Configure shadows, materials, skin tint, and export skeleton/attachment anchors
  useEffect(() => {
    const { skeleton, bonesByName, clonedMaterials } =
      configureModelMaterialsAndShadows(model, skinTintHex);
    const attachmentNodes = resolveAttachmentNodes(
      model,
      bonesByName,
      spec.boneCandidates
    );
    setHeadNode(attachmentNodes.head ?? null);

    onRigReady?.({
      root: model,
      skeleton,
      bonesByName,
      attachmentNodes,
      heightScale,
    });

    return () => {
      for (const mat of clonedMaterials) {
        mat.dispose();
      }
    };
  }, [heightScale, model, onRigReady, skinTintHex, spec.boneCandidates]);

  // Play embedded clips when present on `bridal-model.glb`
  useEffect(() => {
    const clipName = spec.clipNames[animationState];
    const targetAction =
      actions[clipName] ??
      (animationState === "idle" ? actions[Object.keys(actions)[0]] : null);

    if (!targetAction) return;

    const isOneShot =
      animationState === "changing_out" ||
      animationState === "changing_in" ||
      animationState === "settling";

    targetAction.setLoop(
      isOneShot ? THREE.LoopOnce : THREE.LoopRepeat,
      isOneShot ? 1 : Infinity
    );
    targetAction.clampWhenFinished = isOneShot;
    targetAction.reset().fadeIn(0.28).play();

    return () => {
      targetAction.fadeOut(0.22);
    };
  }, [actions, animationState, spec.clipNames]);

  // `useAnimations` already ticks `mixer` inside its internal `useFrame`.
  return (
    <group scale={heightScale} name="MM_AvatarRoot">
      <primitive object={model} />

      {spec.hairUrl && headNode ? (
        <AvatarAssetErrorBoundary onError={onLoadError}>
          <Suspense fallback={null}>
            <ExternalHairAttachment
              hairUrl={spec.hairUrl}
              headNode={headNode}
              dracoDecoderPath={dracoDecoderPath}
              useMeshopt={useMeshopt}
            />
          </Suspense>
        </AvatarAssetErrorBoundary>
      ) : null}

      {(Object.keys(spec.animationUrls) as AvatarAnimationState[]).map(
        (stateKey) => {
          const animUrl = spec.animationUrls[stateKey];
          if (!animUrl) return null;
          return (
            <AvatarAssetErrorBoundary key={stateKey} onError={onLoadError}>
              <Suspense fallback={null}>
                <ExternalAnimationClipTrack
                  url={animUrl}
                  targetRoot={model}
                  mixer={mixer}
                  clipName={spec.clipNames[stateKey]}
                  active={animationState === stateKey}
                  loopOnce={
                    stateKey === "changing_out" ||
                    stateKey === "changing_in" ||
                    stateKey === "settling"
                  }
                  dracoDecoderPath={dracoDecoderPath}
                  useMeshopt={useMeshopt}
                />
              </Suspense>
            </AvatarAssetErrorBoundary>
          );
        }
      )}
    </group>
  );
}

/**
 * Photorealistic Digital Human Loader (`public/3d/avatar/bridal-model.glb`).
 *
 * Intentionally renders nothing if `spec.assetsAvailable` is `false` or if the
 * external GLB fails to load—never substitutes primitive mannequin shapes.
 * Wrap in a React `<Suspense>` and pair with `WardrobeScene` fallback UI.
 */
export function Avatar({
  spec = AVATAR_ASSET_CONFIG,
  heightCm = 165,
  skinTintHex,
  animationState = "idle",
  dracoDecoderPath = true,
  useMeshopt = true,
  onRigReady,
  onLoadError,
}: AvatarProps) {
  if (!spec.assetsAvailable || !spec.modelUrl) {
    return null;
  }

  return (
    <AvatarAssetErrorBoundary onError={onLoadError}>
      <Suspense fallback={null}>
        <AvatarModel
          spec={spec}
          heightCm={heightCm}
          skinTintHex={skinTintHex}
          animationState={animationState}
          dracoDecoderPath={dracoDecoderPath}
          useMeshopt={useMeshopt}
          onRigReady={onRigReady}
          onLoadError={onLoadError}
        />
      </Suspense>
    </AvatarAssetErrorBoundary>
  );
}

export default Avatar;
