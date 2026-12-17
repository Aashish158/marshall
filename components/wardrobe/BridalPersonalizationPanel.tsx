"use client";

import React from "react";
import {
  CUSTOMIZATION_CATEGORIES,
  OUTFIT_COLOURS,
  SKIN_TONES,
  WARDROBE_COLLECTIONS,
  type AccessoryKey,
  type BridalWardrobeState,
  type CustomizationKey,
  type FitProfile,
} from "@/lib/data/wardrobe";
import { SkinToneSelector } from "./SkinToneSelector";
import { FitProfileSelector } from "./FitProfileSelector";
import { OutfitColourSelector } from "./OutfitColourSelector";
import { AccessorySelector } from "./AccessorySelector";
import { AdditionalCustomization } from "./AdditionalCustomization";
import { BridalLookSummary } from "./BridalLookSummary";

interface BridalPersonalizationPanelProps {
  state: BridalWardrobeState;
  onSelectSkinTone: (id: string) => void;
  onSelectFitProfile: (fitProfile: FitProfile) => void;
  onSelectOutfitColour: (id: string) => void;
  onChangeCustomization: (key: CustomizationKey, value: string) => void;
  onToggleAccessory: (key: AccessoryKey, enabled: boolean) => void;
  onAddToBag: () => void;
  onBuyNow: () => void;
  onToggleFavourite: () => void;
  onSaveLook: () => void;
  onProceedToConsultation: () => void;
}

export function BridalPersonalizationPanel({
  state,
  onSelectSkinTone,
  onSelectFitProfile,
  onSelectOutfitColour,
  onChangeCustomization,
  onToggleAccessory,
  onAddToBag,
  onBuyNow,
  onToggleFavourite,
  onSaveLook,
  onProceedToConsultation,
}: BridalPersonalizationPanelProps) {
  const collection =
    WARDROBE_COLLECTIONS.find((c) => c.id === state.selectedCollection) ??
    WARDROBE_COLLECTIONS[0];
  const skinTone =
    SKIN_TONES.find((t) => t.id === state.selectedSkinTone) ?? SKIN_TONES[0];
  const outfitColour =
    OUTFIT_COLOURS.find((c) => c.id === state.selectedOutfitColour) ??
    OUTFIT_COLOURS[0];

  return (
    <div className="flex flex-col justify-between h-full">
      <div>
        <h3 className="text-[11px] font-sans uppercase tracking-[0.22em] text-[#3D1020] mb-5">
          Personalize Your Look
        </h3>

        <SkinToneSelector
          skinTones={SKIN_TONES}
          selectedSkinToneId={state.selectedSkinTone}
          onSelectSkinTone={onSelectSkinTone}
        />

        <FitProfileSelector
          fitProfile={state.fitProfile}
          onChange={onSelectFitProfile}
        />

        <OutfitColourSelector
          colours={OUTFIT_COLOURS}
          selectedColourId={state.selectedOutfitColour}
          onSelectColour={onSelectOutfitColour}
        />

        <AdditionalCustomization
          categories={CUSTOMIZATION_CATEGORIES}
          state={state}
          onChangeOption={onChangeCustomization}
        />

        <AccessorySelector
          selection={state.accessories}
          onChange={onToggleAccessory}
        />
      </div>

      <BridalLookSummary
        state={state}
        collection={collection}
        skinTone={skinTone}
        outfitColour={outfitColour}
        onAddToBag={onAddToBag}
        onBuyNow={onBuyNow}
        onToggleFavourite={onToggleFavourite}
        onSaveLook={onSaveLook}
        onProceedToConsultation={onProceedToConsultation}
      />
    </div>
  );
}
