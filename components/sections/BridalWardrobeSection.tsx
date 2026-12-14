"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_WARDROBE_STATE,
  MODEL_POSES,
  WARDROBE_COLLECTIONS,
  WARDROBE_STORAGE_KEY,
  type BridalWardrobeState,
  type CustomizationKey,
} from "@/lib/data/wardrobe";
import { gsap, prefersReducedMotion, registerGSAP, useGSAP } from "@/lib/gsap";
import { BridalWardrobeHeader } from "@/components/wardrobe/BridalWardrobeHeader";
import { BridalStudioLayout } from "@/components/wardrobe/BridalStudioLayout";
import { BridalCollectionSelector } from "@/components/wardrobe/BridalCollectionSelector";
import { BridalModelStage } from "@/components/wardrobe/BridalModelStage";
import { BridalPersonalizationPanel } from "@/components/wardrobe/BridalPersonalizationPanel";

export function BridalWardrobeSection() {
  const [state, setState] = useState<BridalWardrobeState>(DEFAULT_WARDROBE_STATE);
  const studioRef = useRef<HTMLDivElement>(null);

  // Hydrate previously saved preferences safely on client
  useEffect(() => {
    try {
      const raw = localStorage.getItem(WARDROBE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<BridalWardrobeState>;
        setState((prev) => ({
          ...prev,
          ...parsed,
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
                onSelectCollection={(id) =>
                  updatePreference("selectedCollection", id)
                }
              />
            }
            centerStage={
              <BridalModelStage
                poses={MODEL_POSES}
                selectedPoseId={state.selectedPose}
                onSelectPose={(id) => updatePreference("selectedPose", id)}
                onReset={handleReset}
              />
            }
            rightPersonalization={
              <BridalPersonalizationPanel
                state={state}
                onSelectSkinTone={(id) =>
                  updatePreference("selectedSkinTone", id)
                }
                onSelectOutfitColour={(id) =>
                  updatePreference("selectedOutfitColour", id)
                }
                onChangeCustomization={handleChangeCustomization}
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
