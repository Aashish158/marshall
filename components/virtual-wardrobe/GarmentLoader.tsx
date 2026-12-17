"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SkeletonUtils } from "three-stdlib";
import type {
  AvatarAnimationState,
  BridalDressCollection,
  GarmentPieceAsset,
  GarmentPieceKey,
  PBRTextureSet,
} from "@/data/bridal-collections";
import type { AvatarRigInfo } from "./Avatar";

export interface GarmentPieceSelection {
  blouse: boolean;
  skirt: boolean;
  dupatta: boolean;
}

export interface GarmentLoaderProps {
  collection: BridalDressCollection;
  /** Independent toggle state for blouse, lehenga skirt, and dupatta. */
  enabledPieces?: GarmentPieceSelection;
  /** Live skeleton & attachment nodes provided by `<Avatar onRigReady={...} />`. */
  avatarRig: AvatarRigInfo | null;
  /** Synchronizes baked cloth clips with character changing / settling states. */
  animationState?: AvatarAnimationState;
  /** Optional dye/colourway accent tint for tintable fabric slots. */
  colourVariantHex?: string;
  /** Draco decoder path or flag (`true` uses Drei's CDN decoder). */
  dracoDecoderPath?: string | boolean;
  /** Enable Meshopt compression decoding for optimized garment GLBs. */
  useMeshopt?: boolean;
  /** Fired when a specific modular piece finishes mounting. */
  onPieceLoaded?: (piece: GarmentPieceKey) => void;
  /** Fired if a modular garment GLB fails to load. */
  onPieceError?: (piece: GarmentPieceKey, error: unknown) => void;
}

const DEFAULT_ENABLED_PIECES: GarmentPieceSelection = {
  blouse: true,
  skirt: true,
  dupatta: true,
};

function normalizeBoneName(name: string): string {
  return name
    .replace(/^mixamorig[:_]?/i, "")
    .replace(/^CC_Base_/i, "")
    .replace(/^MM_/i, "")
    .trim()
    .toLowerCase();
}

function matchesAnyPrefix(name: string, prefixes?: string[]): boolean {
  if (!prefixes || prefixes.length === 0) return false;
  const lower = name.toLowerCase();
  return prefixes.some((prefix) => lower.includes(prefix.toLowerCase()));
}

/**
 * Rebinds a garment's `SkinnedMesh` directly to the Avatar's live bones so
 * blouse, lehenga waistband, and dupatta move in sync with the character rig.
 */
function bindGarmentToAvatarRig(
  garmentRoot: THREE.Object3D,
  avatarRig: AvatarRigInfo
): number {
  let reboundCount = 0;

  garmentRoot.traverse((obj) => {
    if (!(obj as THREE.SkinnedMesh).isSkinnedMesh) return;
    const skinned = obj as THREE.SkinnedMesh;
    const sourceSkeleton = skinned.skeleton;
    if (!sourceSkeleton) return;

    const mappedBones: THREE.Bone[] = [];
    let matchedBones = 0;

    for (const srcBone of sourceSkeleton.bones) {
      const targetBone =
        avatarRig.bonesByName.get(srcBone.name) ??
        avatarRig.bonesByName.get(normalizeBoneName(srcBone.name));

      if (targetBone) {
        mappedBones.push(targetBone);
        matchedBones += 1;
      } else {
        mappedBones.push(srcBone);
      }
    }

    if (matchedBones > 0) {
      const retargetedSkeleton = new THREE.Skeleton(
        mappedBones,
        sourceSkeleton.boneInverses
      );
      skinned.bind(retargetedSkeleton, skinned.bindMatrix);
      reboundCount += 1;
    }
  });

  return reboundCount;
}

function loadOptionalPBRTextures(
  textureSet: PBRTextureSet | undefined,
  onReady: (loaded: Partial<Record<keyof PBRTextureSet, THREE.Texture>>) => void
): () => void {
  if (!textureSet) return () => {};

  const loader = new THREE.TextureLoader();
  let cancelled = false;
  const loadedTextures: THREE.Texture[] = [];
  const result: Partial<Record<keyof PBRTextureSet, THREE.Texture>> = {};

  const entries = (Object.keys(textureSet) as Array<keyof PBRTextureSet>).filter(
    (key) => Boolean(textureSet[key])
  );

  if (entries.length === 0) return () => {};

  let remaining = entries.length;

  for (const key of entries) {
    const url = textureSet[key] as string;
    loader.load(
      url,
      (texture) => {
        if (cancelled) {
          texture.dispose();
          return;
        }
        texture.flipY = false;
        texture.colorSpace =
          key === "baseColor" ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        texture.needsUpdate = true;
        loadedTextures.push(texture);
        result[key] = texture;
        remaining -= 1;
        if (remaining === 0) {
          onReady(result);
        }
      },
      undefined,
      () => {
        // Missing optional override map: preserve maps embedded inside the GLB
        remaining -= 1;
        if (remaining === 0 && !cancelled) {
          onReady(result);
        }
      }
    );
  }

  return () => {
    cancelled = true;
    for (const tex of loadedTextures) {
      tex.dispose();
    }
  };
}

class GarmentErrorBoundary extends React.Component<
  {
    piece: GarmentPieceKey;
    onError?: (piece: GarmentPieceKey, error: unknown) => void;
    children: React.ReactNode;
  },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    this.props.onError?.(this.props.piece, error);
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

function GarmentPiece({
  pieceKey,
  pieceSpec,
  avatarRig,
  animationState,
  colourVariantHex,
  dracoDecoderPath,
  useMeshopt,
  onPieceLoaded,
}: {
  pieceKey: GarmentPieceKey;
  pieceSpec: GarmentPieceAsset;
  avatarRig: AvatarRigInfo | null;
  animationState: AvatarAnimationState;
  colourVariantHex?: string;
  dracoDecoderPath: string | boolean;
  useMeshopt: boolean;
  onPieceLoaded?: (piece: GarmentPieceKey) => void;
}) {
  const { scene, animations } = useGLTF(
    pieceSpec.url,
    dracoDecoderPath,
    useMeshopt
  );
  const pieceGroup = useMemo(
    () => SkeletonUtils.clone(scene) as THREE.Group,
    [scene]
  );
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<Map<string, THREE.AnimationAction>>(new Map());
  const textureOverridesRef = useRef<
    Partial<Record<keyof PBRTextureSet, THREE.Texture>>
  >({});

  // Prepare materials, shadows, skeleton binding, and baked cloth clips
  useEffect(() => {
    const clonedMaterials: THREE.Material[] = [];
    const tintColor = colourVariantHex
      ? new THREE.Color(colourVariantHex)
      : null;

    pieceGroup.traverse((obj) => {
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
            if (cloned.emissiveMap) {
              cloned.emissiveMap.colorSpace = THREE.SRGBColorSpace;
            }
            if (!(cloned.userData.__mmBaseColor instanceof THREE.Color)) {
              cloned.userData.__mmBaseColor = cloned.color.clone();
            }
            // Dupatta / net / silk chiffon layers require double-sided rendering
            if (pieceKey === "dupatta") {
              cloned.side = THREE.DoubleSide;
            }
            // Preserve embroidery metallic properties; optionally tint base cloth
            if (
              tintColor &&
              matchesAnyPrefix(cloned.name, pieceSpec.tintableMaterials) &&
              !matchesAnyPrefix(cloned.name, pieceSpec.embroideryMaterials)
            ) {
              cloned.color
                .copy(cloned.userData.__mmBaseColor as THREE.Color)
                .lerp(tintColor, 0.25);
            }
            cloned.needsUpdate = true;
          }
          return cloned;
        });

        mesh.material = Array.isArray(mesh.material)
          ? nextMats
          : nextMats[0];
      }
    });

    if (avatarRig) {
      bindGarmentToAvatarRig(pieceGroup, avatarRig);
    }

    // Set up baked cloth animation mixer if clips are embedded in the garment GLB
    const mixer = new THREE.AnimationMixer(pieceGroup);
    mixerRef.current = mixer;
    const actionMap = new Map<string, THREE.AnimationAction>();
    for (const clip of animations) {
      actionMap.set(clip.name, mixer.clipAction(clip, pieceGroup));
    }
    actionsRef.current = actionMap;

    // Optional external PBR maps from `public/3d/dresses/<collection>/textures/`
    const cleanupTextures = loadOptionalPBRTextures(
      pieceSpec.textures,
      (loaded) => {
        textureOverridesRef.current = loaded;
        for (const mat of clonedMaterials) {
          if (
            mat instanceof THREE.MeshStandardMaterial &&
            !matchesAnyPrefix(mat.name, pieceSpec.embroideryMaterials)
          ) {
            if (loaded.baseColor) mat.map = loaded.baseColor;
            if (loaded.normal) mat.normalMap = loaded.normal;
            if (loaded.roughness) mat.roughnessMap = loaded.roughness;
            if (loaded.metallic) mat.metalnessMap = loaded.metallic;
            if (loaded.ao) mat.aoMap = loaded.ao;
            mat.needsUpdate = true;
          }
        }
      }
    );

    onPieceLoaded?.(pieceKey);

    return () => {
      cleanupTextures();
      mixer.stopAllAction();
      mixer.uncacheRoot(pieceGroup);
      mixerRef.current = null;
      actionsRef.current.clear();

      // Dispose cloned materials only; BufferGeometries belong to useGLTF cache
      for (const mat of clonedMaterials) {
        mat.dispose();
      }
    };
  }, [
    animations,
    avatarRig,
    colourVariantHex,
    onPieceLoaded,
    pieceGroup,
    pieceKey,
    pieceSpec.embroideryMaterials,
    pieceSpec.textures,
    pieceSpec.tintableMaterials,
  ]);

  // Synchronize baked cloth clips with avatar transition phases
  useEffect(() => {
    const actions = actionsRef.current;
    if (actions.size === 0) return;

    const targetClipName =
      animationState === "changing_in"
        ? pieceSpec.clothClips?.changeIn
        : animationState === "settling"
          ? pieceSpec.clothClips?.settle
          : pieceSpec.clothClips?.idle;

    const action =
      (targetClipName ? actions.get(targetClipName) : undefined) ??
      (animationState === "idle"
        ? Array.from(actions.values())[0]
        : undefined);

    if (!action) return;

    const isOneShot =
      animationState === "changing_in" || animationState === "settling";
    action.setLoop(
      isOneShot ? THREE.LoopOnce : THREE.LoopRepeat,
      isOneShot ? 1 : Infinity
    );
    action.clampWhenFinished = isOneShot;
    action.reset().fadeIn(0.3).play();

    return () => {
      action.fadeOut(0.25);
    };
  }, [animationState, pieceSpec.clothClips]);

  useFrame((_, delta) => {
    mixerRef.current?.update(delta);
  });

  const heightScale = avatarRig?.heightScale ?? 1;

  return (
    <group
      name={`MM_Garment_${pieceKey}`}
      scale={heightScale}
    >
      <primitive object={pieceGroup} />
    </group>
  );
}

/**
 * Modular Bridal Garment Loader.
 *
 * Independently mounts and unmounts `blouse.glb`, `skirt.glb`, and `dupatta.glb`
 * from `public/3d/dresses/<collection>/`, binds skinned meshes to the Avatar's
 * live skeleton, loads external PBR maps from `textures/`, and plays baked
 * cloth clips. Never falls back to geometric cones/cylinders.
 */
export function GarmentLoader({
  collection,
  enabledPieces = DEFAULT_ENABLED_PIECES,
  avatarRig,
  animationState = "idle",
  colourVariantHex,
  dracoDecoderPath = true,
  useMeshopt = true,
  onPieceLoaded,
  onPieceError,
}: GarmentLoaderProps) {
  if (!collection.assetsAvailable) {
    return null;
  }

  const orderedPieces: GarmentPieceKey[] = ["blouse", "skirt", "dupatta"];

  return (
    <group name={`MM_Dress_${collection.id}`}>
      {orderedPieces.map((pieceKey) => {
        if (!enabledPieces[pieceKey]) return null;
        const pieceSpec = collection.pieces[pieceKey];
        if (!pieceSpec?.url) return null;

        return (
          <GarmentErrorBoundary
            key={`${collection.id}-${pieceKey}`}
            piece={pieceKey}
            onError={onPieceError}
          >
            <Suspense fallback={null}>
              <GarmentPiece
                pieceKey={pieceKey}
                pieceSpec={pieceSpec}
                avatarRig={avatarRig}
                animationState={animationState}
                colourVariantHex={colourVariantHex}
                dracoDecoderPath={dracoDecoderPath}
                useMeshopt={useMeshopt}
                onPieceLoaded={onPieceLoaded}
              />
            </Suspense>
          </GarmentErrorBoundary>
        );
      })}
    </group>
  );
}

export function preloadDressCollection(
  collection: BridalDressCollection,
  dracoDecoderPath: string | boolean = true,
  useMeshopt = true
): void {
  if (!collection.assetsAvailable) return;
  (["blouse", "skirt", "dupatta"] as GarmentPieceKey[]).forEach((piece) => {
    const url = collection.pieces[piece]?.url;
    if (url) {
      useGLTF.preload(url, dracoDecoderPath, useMeshopt);
    }
  });
}

export function clearDressCollectionCache(
  collection: BridalDressCollection
): void {
  (["blouse", "skirt", "dupatta"] as GarmentPieceKey[]).forEach((piece) => {
    const url = collection.pieces[piece]?.url;
    if (url) {
      useGLTF.clear(url);
    }
  });
}

export default GarmentLoader;
