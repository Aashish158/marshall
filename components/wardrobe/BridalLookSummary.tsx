"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Check, Heart, ShoppingBag } from "lucide-react";
import {
  FIT_SIZES,
  type BridalWardrobeState,
  type OutfitColourOption,
  type SkinToneOption,
  type WardrobeCollection,
} from "@/lib/data/wardrobe";

interface BridalLookSummaryProps {
  state: BridalWardrobeState;
  collection: WardrobeCollection;
  skinTone: SkinToneOption;
  outfitColour: OutfitColourOption;
  onAddToBag: () => void;
  onBuyNow: () => void;
  onToggleFavourite: () => void;
  onSaveLook: () => void;
  onProceedToConsultation: () => void;
}

export function BridalLookSummary({
  state,
  collection,
  skinTone,
  outfitColour,
  onAddToBag,
  onBuyNow,
  onToggleFavourite,
  onSaveLook,
  onProceedToConsultation,
}: BridalLookSummaryProps) {
  const summaryRows = [
    { label: "Collection", value: collection.name },
    { label: "Outfit Colour", value: outfitColour.name },
    { label: "Skin Tone", value: skinTone.name },
    {
      label: "Fit",
      value: `${
        FIT_SIZES.find((size) => size.id === state.fitProfile.size)?.label ??
        "Custom"
      } · ${state.fitProfile.heightCm} cm`,
    },
    { label: "View", value: `${Math.round(state.viewAngle)}°` },
    { label: "Lehenga", value: state.lehengaStyle },
    { label: "Dupatta", value: state.dupattaStyle },
    { label: "Jewellery", value: state.jewellery },
    { label: "Sleeves", value: state.sleeveDesign },
    { label: "Embroidery", value: state.embroidery },
  ];

  return (
    <div className="pt-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="font-editorial text-2xl font-light text-[#3D1020]">
            Your Dream Look
          </h4>
          <p className="mt-0.5 text-xs font-light text-[#242020]/70">
            A silhouette inspired by your personal style.
          </p>
        </div>

        <button
          type="button"
          aria-pressed={state.isFavourite}
          aria-label={
            state.isFavourite
              ? "Remove from favourite bridal look"
              : "Mark as favourite bridal look"
          }
          onClick={onToggleFavourite}
          className={`flex h-9 w-9 shrink-0 items-center justify-center border transition-colors cursor-pointer ${
            state.isFavourite
              ? "border-[#641C32] bg-[#641C32]/10 text-[#641C32]"
              : "border-[#E9DFD2] bg-transparent text-[#A58A8D] hover:border-[#641C32] hover:text-[#641C32]"
          }`}
        >
          <Heart
            className="h-4 w-4"
            strokeWidth={1.4}
            fill={state.isFavourite ? "currentColor" : "none"}
          />
        </button>
      </div>

      <div className="mt-4 flex items-baseline justify-between border-t border-[#E9DFD2] pt-3">
        <span className="text-[10px] uppercase tracking-[0.16em] text-[#A58A8D]">
          Atelier Price
        </span>
        <span className="font-editorial text-xl font-light text-[#3D1020]">
          NPR {collection.priceNpr.toLocaleString("en-NP")}
        </span>
      </div>

      {/* Clean Preference Summary */}
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 border-y border-[#E9DFD2] py-4 text-xs">
        {summaryRows.map((row) => (
          <div key={row.label} className="min-w-0">
            <dt className="text-[10px] uppercase tracking-[0.16em] text-[#A58A8D]">
              {row.label}
            </dt>
            <dd className="mt-0.5 truncate text-[#242020]">{row.value}</dd>
          </div>
        ))}
      </dl>

      {/* Primary & Secondary Actions */}
      <div className="mt-5 space-y-2.5">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onAddToBag}
            className="flex items-center justify-center gap-2 border border-[#3D1020] bg-transparent px-3 py-3.5 text-[10px] font-sans uppercase tracking-[0.16em] text-[#3D1020] transition-colors hover:bg-[#3D1020] hover:text-[#F8F4ED] cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
            Add to Bag
          </button>
          <button
            type="button"
            onClick={onBuyNow}
            className="bg-[#641C32] px-3 py-3.5 text-[10px] font-sans uppercase tracking-[0.16em] text-[#F8F4ED] transition-colors hover:bg-[#3D1020] cursor-pointer"
          >
            Buy Now
          </button>
        </div>

        <button
          type="button"
          onClick={onSaveLook}
          className="flex w-full items-center justify-center gap-2 bg-[#3D1020] px-6 py-3.5 text-[11px] font-sans uppercase tracking-[0.22em] text-[#F8F4ED] hover:bg-[#641C32] transition-colors cursor-pointer"
        >
          {state.isSaved ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#E4D2A8]" strokeWidth={1.6} />
              <span>Bridal Look Saved Locally</span>
            </>
          ) : (
            <span>Save My Bridal Look</span>
          )}
        </button>

        {state.isSaved && (
          <p
            role="status"
            className="text-center text-[11px] font-light text-[#641C32]"
          >
            Preferences saved in your browser for your consultation.
          </p>
        )}

        <Link
          href="/contact?from=wardrobe"
          onClick={onProceedToConsultation}
          className="group flex w-full items-center justify-center gap-2 border border-[#641C32] px-6 py-3.5 text-[11px] font-sans uppercase tracking-[0.2em] text-[#641C32] hover:bg-[#641C32] hover:text-[#F8F4ED] transition-colors"
        >
          <span>Book a Private Consultation</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={1.35}
          />
        </Link>
      </div>
    </div>
  );
}
