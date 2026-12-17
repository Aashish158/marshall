"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_ACCESSORIES,
  DEFAULT_FIT_PROFILE,
  DEFAULT_WARDROBE_STATE,
  MODEL_POSES,
  OUTFIT_COLOURS,
  SKIN_TONES,
  WARDROBE_COLLECTIONS,
  WARDROBE_STORAGE_KEY,
  type AccessoryKey,
  type BridalWardrobeState,
  type CustomizationKey,
  type FitProfile,
} from "@/lib/data/wardrobe";
import { useAtelier } from "@/lib/context/AtelierContext";
import { gsap, prefersReducedMotion, registerGSAP, useGSAP } from "@/lib/gsap";
import { BridalWardrobeHeader } from "@/components/wardrobe/BridalWardrobeHeader";
import { BridalStudioLayout } from "@/components/wardrobe/BridalStudioLayout";
import { BridalCollectionSelector } from "@/components/wardrobe/BridalCollectionSelector";
import { BridalModelStage } from "@/components/wardrobe/BridalModelStage";
import { BridalPersonalizationPanel } from "@/components/wardrobe/BridalPersonalizationPanel";

export function BridalWardrobeSection() {
  const [state, setState] = useState<BridalWardrobeState>(DEFAULT_WARDROBE_STATE);
  const studioRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { addToBag, openDrawer } = useAtelier();

  // Hydrate previously saved preferences safely on client
  useEffect(() => {
    try {
      const raw = localStorage.getItem(WARDROBE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<BridalWardrobeState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
          fitProfile: {
            ...DEFAULT_FIT_PROFILE,
            ...(parsed.fitProfile ?? {}),
          },
          accessories: {
            ...DEFAULT_ACCESSORIES,
            ...(parsed.accessories ?? {}),
          },
          isSaved: Boolean(parsed.savedAt),
        }));
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  // Restrained studio entrance reveal
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      registerGSAP();

      gsap.fromTo(
        studioRef.current,
        { opacity: 0.92, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: studioRef.current,
            start: "top 86%",
            once: true,
          },
        }
      );
    },
    { scope: studioRef }
  );

  const updatePreference = useCallback(
    <K extends keyof BridalWardrobeState>(
      key: K,
      value: BridalWardrobeState[K]
    ) => {
      setState((prev) => ({
        ...prev,
        [key]: value,
        isSaved: false,
      }));
    },
    []
  );

  const handleSelectCollection = useCallback((id: string) => {
    const collection = WARDROBE_COLLECTIONS.find((item) => item.id === id);
    if (!collection) return;
    setState((prev) => ({
      ...prev,
      selectedCollection: id,
      selectedOutfitColour: collection.defaultColourId,
      lehengaStyle: collection.defaultLehengaStyle,
      dupattaStyle: collection.defaultDupattaStyle,
      embroidery: collection.defaultEmbroidery,
      isSaved: false,
    }));
  }, []);

  const handleSelectPose = useCallback((id: string) => {
    const pose = MODEL_POSES.find((item) => item.id === id);
    if (!pose) return;
    setState((prev) => ({
      ...prev,
      selectedPose: id,
      viewAngle: pose.angle,
    }));
  }, []);

  const handleAngleChange = useCallback((radians: number) => {
    const degrees = ((radians * 180) / Math.PI + 360) % 360;
    setState((prev) => ({ ...prev, viewAngle: degrees }));
  }, []);

  const handleSelectFitProfile = useCallback(
    (fitProfile: FitProfile) => updatePreference("fitProfile", fitProfile),
    [updatePreference]
  );

  const handleChangeCustomization = useCallback(
    (key: CustomizationKey, value: string) => {
      setState((prev) => ({
        ...prev,
        [key]: value,
        isSaved: false,
      }));
    },
    []
  );

  const handleToggleAccessory = useCallback(
    (key: AccessoryKey, enabled: boolean) => {
      setState((prev) => ({
        ...prev,
        accessories: { ...prev.accessories, [key]: enabled },
        isSaved: false,
      }));
    },
    []
  );

  const addSelectedLookToBag = useCallback(() => {
    const collection =
      WARDROBE_COLLECTIONS.find(
        (item) => item.id === state.selectedCollection
      ) ?? WARDROBE_COLLECTIONS[0];
    const colour =
      OUTFIT_COLOURS.find((item) => item.id === state.selectedOutfitColour) ??
      OUTFIT_COLOURS[0];
    const size =
      state.fitProfile.size === "custom"
        ? "Custom Atelier Measurements"
        : state.fitProfile.size.toUpperCase();

    addToBag({
      slug: collection.lookSlug,
      size,
      note: `${collection.name} · ${colour.name} · ${state.lehengaStyle} · ${state.embroidery}`,
    });
  }, [addToBag, state]);

  const handleAddToBag = useCallback(() => {
    addSelectedLookToBag();
    openDrawer("bag");
  }, [addSelectedLookToBag, openDrawer]);

  const handleBuyNow = useCallback(() => {
    addSelectedLookToBag();
    router.push("/contact?from=bag");
  }, [addSelectedLookToBag, router]);

  const handleToggleFavourite = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isFavourite: !prev.isFavourite,
      isSaved: false,
    }));
  }, []);

  const persistState = useCallback((next: BridalWardrobeState) => {
    try {
      localStorage.setItem(WARDROBE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }, []);

  const handleSaveLook = useCallback(() => {
    setState((prev) => {
      const next: BridalWardrobeState = {
        ...prev,
        isSaved: true,
        savedAt: new Date().toISOString(),
      };
      persistState(next);
      return next;
    });
  }, [persistState]);

  const handleProceedToConsultation = useCallback(() => {
    setState((prev) => {
      const next: BridalWardrobeState = {
        ...prev,
        savedAt: prev.savedAt ?? new Date().toISOString(),
      };
      persistState(next);
      return next;
    });
  }, [persistState]);

  const handleReset = useCallback(() => {
    try {
      localStorage.removeItem(WARDROBE_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setState(DEFAULT_WARDROBE_STATE);
  }, []);

  const selectedCollection =
    WARDROBE_COLLECTIONS.find(
      (collection) => collection.id === state.selectedCollection
    ) ?? WARDROBE_COLLECTIONS[0];
  const selectedSkinTone =
    SKIN_TONES.find((tone) => tone.id === state.selectedSkinTone) ??
    SKIN_TONES[0];
  const selectedOutfitColour =
    OUTFIT_COLOURS.find((colour) => colour.id === state.selectedOutfitColour) ??
    OUTFIT_COLOURS[0];

  return (
    <section
      id="bridal-wardrobe"
      aria-labelledby="bridal-wardrobe-heading"
      className="border-b border-[#E9DFD2] bg-[#F8F4ED] text-[#242020] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <BridalWardrobeHeader />

        <div ref={studioRef}>
          <BridalStudioLayout
            leftCollection={
              <BridalCollectionSelector
                collections={WARDROBE_COLLECTIONS}
                selectedCollectionId={state.selectedCollection}
                onSelectCollection={handleSelectCollection}
              />
            }
            centerStage={
              <BridalModelStage
                poses={MODEL_POSES}
                state={state}
                skinHex={selectedSkinTone.hex}
                fabricHex={selectedOutfitColour.hex}
                accentHex={selectedCollection.secondaryHex}
                silhouette={selectedCollection.silhouette}
                onSelectPose={handleSelectPose}
                onAngleChange={handleAngleChange}
                onReset={handleReset}
              />
            }
            rightPersonalization={
              <BridalPersonalizationPanel
                state={state}
                onSelectSkinTone={(id) =>
                  updatePreference("selectedSkinTone", id)
                }
                onSelectFitProfile={handleSelectFitProfile}
                onSelectOutfitColour={(id) =>
                  updatePreference("selectedOutfitColour", id)
                }
                onChangeCustomization={handleChangeCustomization}
                onToggleAccessory={handleToggleAccessory}
                onAddToBag={handleAddToBag}
                onBuyNow={handleBuyNow}
                onToggleFavourite={handleToggleFavourite}
                onSaveLook={handleSaveLook}
                onProceedToConsultation={handleProceedToConsultation}
              />
            }
          />
        </div>
      </div>
    </section>
  );
}
