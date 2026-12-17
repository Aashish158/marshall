"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Gem,
  Layers,
  Scissors,
  Sparkles,
  Shirt,
} from "lucide-react";
import type {
  BridalWardrobeState,
  CustomizationCategory,
  CustomizationKey,
} from "@/lib/data/wardrobe";

interface AdditionalCustomizationProps {
  categories: CustomizationCategory[];
  state: BridalWardrobeState;
  onChangeOption: (key: CustomizationKey, value: string) => void;
}

const CATEGORY_ICONS: Record<CustomizationKey, React.ElementType> = {
  lehengaStyle: Layers,
  dupattaStyle: Sparkles,
  jewellery: Gem,
  sleeveDesign: Shirt,
  embroidery: Scissors,
};

export function AdditionalCustomization({
  categories,
  state,
  onChangeOption,
}: AdditionalCustomizationProps) {
  const [openKey, setOpenKey] = useState<CustomizationKey | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openKey) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenKey(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [openKey]);

  const activeCategory = categories.find((c) => c.key === openKey) ?? null;

  return (
    <div ref={containerRef} className="py-6 border-b border-[#E9DFD2]">
      <div className="flex items-baseline justify-between gap-2">
        <h4 className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#3D1020]">
          D. Additional Customization
        </h4>
        <span className="text-[10px] uppercase tracking-[0.14em] text-[#A58A8D]">
          Select to Refine
        </span>
      </div>

      {/* Compact 5-Item Trigger Row */}
      <div className="mt-4 grid grid-cols-5 gap-1.5">
        {categories.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.key];
          const isOpen = openKey === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenKey(isOpen ? null : cat.key)}
              className={`flex flex-col items-center justify-between border px-1.5 py-2.5 text-center transition-colors cursor-pointer ${
                isOpen
                  ? "border-[#641C32] bg-[#3D1020] text-[#F8F4ED]"
                  : "border-[#E9DFD2] bg-white/45 text-[#3D1020] hover:border-[#641C32]/60"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${
                  isOpen ? "text-[#E4D2A8]" : "text-[#641C32]"
                }`}
                strokeWidth={1.3}
              />
              <span className="mt-1.5 text-[10px] leading-tight tracking-[0.04em]">
                {cat.shortLabel}
              </span>
              <ChevronDown
                className={`mt-1 h-2.5 w-2.5 transition-transform duration-200 ${
                  isOpen ? "rotate-180 text-[#E4D2A8]" : "text-[#A58A8D]"
                }`}
                strokeWidth={1.4}
              />
            </button>
          );
        })}
      </div>

      {/* Compact Expanded Option Selector */}
      {activeCategory && (
        <div
          role="region"
          aria-label={`${activeCategory.label} options`}
          className="mt-3 border border-[#C6A56B]/45 bg-white/75 p-4 transition-all duration-200"
        >
          <div className="flex items-center justify-between pb-2.5 border-b border-[#E9DFD2]">
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#641C32]">
              {activeCategory.label}
            </span>
            <button
              type="button"
              onClick={() => setOpenKey(null)}
              className="text-[10px] uppercase tracking-[0.16em] text-[#A58A8D] hover:text-[#3D1020] cursor-pointer"
            >
              Done
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            {activeCategory.options.map((option) => {
              const selected = state[activeCategory.key] === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    onChangeOption(activeCategory.key, option);
                    setOpenKey(null);
                  }}
                  className={`flex items-center justify-between border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    selected
                      ? "border-[#3D1020] bg-[#3D1020] text-[#F8F4ED]"
                      : "border-[#E9DFD2] bg-[#F8F4ED]/60 text-[#242020] hover:border-[#641C32]"
                  }`}
                >
                  <span>{option}</span>
                  {selected && (
                    <Check
                      className="h-3 w-3 shrink-0 text-[#E4D2A8]"
                      strokeWidth={1.75}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
