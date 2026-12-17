/**
 * Asset contract for the realistic virtual fitting room.
 *
 * The current repository has no production GLTF/GLB character or garment
 * assets. `VIRTUAL_FITTING_MANIFEST.enabled` is therefore false and the
 * wardrobe renders the labelled procedural preview instead.
 *
 * To enable the realistic experience, add the assets listed in
 * VIRTUAL_FITTING_ASSETS.md and flip `enabled` to true. No page or component
 * structure needs to change.
 */

import type { AccessoryKey, BridalSilhouette } from "@/lib/data/wardrobe";

export interface CharacterAssetEntry {
  url: string | null;
  /** Node names in the GLB that garments/accessories are attached to. */
  nodes: Record<
    | "root"
    | "hips"
    | "chest"
    | "head"
    | "leftHand"
    | "rightHand"
    | "leftFoot"
    | "rightFoot",
    string
  >;
  clips: {
    idle: string;
    changeOut: string;
    changeIn: string;
    settle: string;
  };
}

export interface GarmentAssetEntry {
  collectionId: string;
  silhouette: BridalSilhouette;
  url: string | null;
  accessoryUrls: Partial<Record<AccessoryKey, string>>;
  clips: {
    changeOut: string;
    changeIn: string;
    settle: string;
  };
  /** Authoring notes used by the loader to choose PBR material tuning. */
  fabricPreset: "silk" | "velvet" | "net" | "satin" | "georgette" | "embroidered";
}

export interface VirtualFittingManifest {
  enabled: boolean;
  character: CharacterAssetEntry;
  garments: GarmentAssetEntry[];
}

export const VIRTUAL_FITTING_MANIFEST: VirtualFittingManifest = {
  enabled: false,
  character: {
    url: null,
    nodes: {
      root: "MM_CharacterRoot",
      hips: "MM_Hips",
      chest: "MM_Chest",
      head: "MM_Head",
      leftHand: "MM_LeftHand",
      rightHand: "MM_RightHand",
      leftFoot: "MM_LeftFoot",
      rightFoot: "MM_RightFoot",
    },
    clips: {
      idle: "Idle_Breath",
      changeOut: "Change_Out",
      changeIn: "Change_In",
      settle: "Settle",
    },
  },
  garments: [],
};

export const REQUIRED_VIRTUAL_FITTING_ASSETS: string[] = [
  "public/assets/3d/character/mm-bridal-character.glb",
  "public/assets/3d/outfits/royal-heritage.glb",
  "public/assets/3d/outfits/regal-grace.glb",
  "public/assets/3d/outfits/timeless-elegance.glb",
  "public/assets/3d/outfits/midnight-bloom.glb",
  "public/assets/3d/outfits/golden-dynasty.glb",
  "public/assets/3d/outfits/blush-romance.glb",
  "public/assets/3d/accessories/dupatta.glb",
  "public/assets/3d/accessories/veil.glb",
  "public/assets/3d/accessories/necklace.glb",
  "public/assets/3d/accessories/earrings.glb",
  "public/assets/3d/accessories/bangles.glb",
  "public/assets/3d/accessories/maang-tikka.glb",
  "public/assets/3d/accessories/waist-belt.glb",
  "public/assets/3d/accessories/bridal-shoes.glb",
];

export const isAssetDrivenFittingReady = (): boolean =>
  VIRTUAL_FITTING_MANIFEST.enabled &&
  Boolean(VIRTUAL_FITTING_MANIFEST.character.url) &&
  VIRTUAL_FITTING_MANIFEST.garments.length > 0;
