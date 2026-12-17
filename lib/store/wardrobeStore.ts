"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  BRIDAL_COLLECTIONS,
  type AvatarAnimationState,
  type BridalAccessoryKey,
  type BridalDressCollection,
  type GarmentPieceKey,
} from "@/data/bridal-collections";
import type { GarmentPieceSelection } from "@/components/virtual-wardrobe/GarmentLoader";

export type CameraPresetKey = "front" | "right" | "back" | "left";

export interface SkinTonePreset {
  id: string;
  name: string;
  hex: string;
}

export const AVATAR_SKIN_TONES: SkinTonePreset[] = [
  { id: "porcelain-ivory", name: "Porcelain Ivory", hex: "#F3D7C3" },
  { id: "warm-alabaster", name: "Warm Alabaster", hex: "#E8C3A8" },
  { id: "soft-sand", name: "Soft Sand", hex: "#DDB08F" },
  { id: "golden-wheat", name: "Golden Wheat", hex: "#CE9B76" },
  { id: "warm-honey", name: "Warm Honey", hex: "#B9805A" },
  { id: "rich-caramel", name: "Rich Caramel", hex: "#945E3E" },
  { id: "deep-espresso", name: "Deep Espresso", hex: "#5C3824" },
];

export const CAMERA_PRESET_ANGLES: Record<CameraPresetKey, number> = {
  front: 0,
  right: Math.PI / 2,
  back: Math.PI,
  left: -Math.PI / 2,
};

export interface WardrobeStoreState {
  selectedCollectionId: string;
  /** The collection currently mounted on the avatar (lags during `changing_out`). */
  displayedCollectionId: string;
  selectedColourId: string;
  selectedSize: string;
  selectedSkinToneId: string;
  heightCm: number;
  enabledPieces: GarmentPieceSelection;
  accessories: Record<BridalAccessoryKey, boolean>;
  animationState: AvatarAnimationState;
  cameraPreset: CameraPresetKey;
  autoRotate: boolean;
  zoomStep: { id: number; direction: "in" | "out" | "reset" } | null;

  // Actions
  selectCollection: (id: string) => void;
  commitDisplayedCollection: (id: string) => void;
  setAnimationState: (state: AvatarAnimationState) => void;
  selectColour: (colourId: string) => void;
  selectSize: (size: string) => void;
  selectSkinTone: (skinToneId: string) => void;
  setHeightCm: (heightCm: number) => void;
  togglePiece: (piece: GarmentPieceKey) => void;
  toggleAccessory: (key: BridalAccessoryKey) => void;
  setCameraPreset: (preset: CameraPresetKey) => void;
  setAutoRotate: (enabled: boolean) => void;
  requestZoom: (direction: "in" | "out" | "reset") => void;
  resetWardrobe: () => void;
}

const DEFAULT_COLLECTION: BridalDressCollection = BRIDAL_COLLECTIONS[0];

const DEFAULT_ACCESSORY_SELECTION: Record<BridalAccessoryKey, boolean> = {
  necklace: true,
  earrings: true,
  bangles: true,
  maangTikka: true,
  waistBelt: true,
  veil: false,
  shoes: true,
};

const DEFAULT_STATE = {
  selectedCollectionId: DEFAULT_COLLECTION.id,
  displayedCollectionId: DEFAULT_COLLECTION.id,
  selectedColourId: DEFAULT_COLLECTION.availableColours[0]?.id ?? "royal-red",
  selectedSize: "M",
  selectedSkinToneId: "golden-wheat",
  heightCm: 165,
  enabledPieces: {
    blouse: true,
    skirt: true,
    dupatta: true,
  },
  accessories: DEFAULT_ACCESSORY_SELECTION,
  animationState: "idle" as AvatarAnimationState,
  cameraPreset: "front" as CameraPresetKey,
  autoRotate: false,
  zoomStep: null,
};

export const useWardrobeStore = create<WardrobeStoreState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_STATE,

      selectCollection: (id) => {
        const next = BRIDAL_COLLECTIONS.find((item) => item.id === id);
        if (!next) return;
        const current = get();
        if (current.selectedCollectionId === id) return;

        // Filter enabled accessories to those compatible with the next dress
        const nextAccessories = { ...current.accessories };
        (Object.keys(nextAccessories) as BridalAccessoryKey[]).forEach(
          (key) => {
            if (!next.compatibleAccessories.includes(key)) {
              nextAccessories[key] = false;
            }
          }
        );

        set({
          selectedCollectionId: id,
          selectedColourId: next.availableColours[0]?.id ?? "",
          accessories: nextAccessories,
          // Trigger human-like outfit change sequence (`ClothAnimation` coordinates swap)
          animationState: "changing_out",
        });
      },

      commitDisplayedCollection: (id) => {
        set({ displayedCollectionId: id });
      },

      setAnimationState: (animationState) => {
        set({ animationState });
      },

      selectColour: (selectedColourId) => {
        set({ selectedColourId });
      },

      selectSize: (selectedSize) => {
        set({ selectedSize });
      },

      selectSkinTone: (selectedSkinToneId) => {
        set({ selectedSkinToneId });
      },

      setHeightCm: (heightCm) => {
        set({ heightCm: Math.min(185, Math.max(150, heightCm)) });
      },

      togglePiece: (piece) => {
        set((state) => ({
          enabledPieces: {
            ...state.enabledPieces,
            [piece]: !state.enabledPieces[piece],
          },
        }));
      },

      toggleAccessory: (key) => {
        set((state) => ({
          accessories: {
            ...state.accessories,
            [key]: !state.accessories[key],
          },
        }));
      },

      setCameraPreset: (cameraPreset) => {
        set({ cameraPreset, autoRotate: false });
      },

      setAutoRotate: (autoRotate) => {
        set({ autoRotate });
      },

      requestZoom: (direction) => {
        set({ zoomStep: { id: Date.now(), direction } });
      },

      resetWardrobe: () => {
        set({
          ...DEFAULT_STATE,
          zoomStep: { id: Date.now(), direction: "reset" },
        });
      },
    }),
    {
      name: "mm_virtual_wardrobe_v2",
      partialize: (state) => ({
        selectedCollectionId: state.selectedCollectionId,
        displayedCollectionId: state.selectedCollectionId,
        selectedColourId: state.selectedColourId,
        selectedSize: state.selectedSize,
        selectedSkinToneId: state.selectedSkinToneId,
        heightCm: state.heightCm,
        enabledPieces: state.enabledPieces,
        accessories: state.accessories,
      }),
    }
  )
);
