"use client";

import React from "react";
import { Check } from "lucide-react";
import type { OutfitColourOption } from "@/lib/data/wardrobe";

interface OutfitColourSelectorProps {
  colours: OutfitColourOption[];
  selectedColourId: string;
  onSelectColour: (id: string) => void;
}

export function OutfitColourSelector({
  colours,
  selectedColourId,
  onSelectColour,
}: OutfitColourSelectorProps) {
  const activeColour =
    colours.find((c) => c.id === selectedColourId) ?? colours[0];

  return (
    <div className="py-6 border-b border-[#E9DFD2]">
      <div className="flex items-baseline justify-between gap-2">
        <h4 className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#3D1020]">
          B. Outfit Colour Selection
        </h4>
        <span className="text-[11px] text-[#A58A8D]">
          {activeColour.name} · {activeColour.hex}
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label="Bridal outfit colour preference"
        className="mt-4 grid grid-cols-5 gap-x-2 gap-y-4"
      >
        {colours.map((colour) => {
          const active = colour.id === selectedColourId;
          return (
            <button
              key={colour.id}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`Outfit colour: ${colour.name} (${colour.hex})`}
              onClick={() => onSelectColour(colour.id)}
              className="group flex flex-col items-center text-center cursor-pointer"
            >
              <span
                className={`relative flex h-8 w-8 items-center justify-center rounded-full border transition-all duration-200 ${
                  active
                    ? "border-[#641C32] ring-1 ring-[#641C32] ring-offset-2 ring-offset-[#F8F4ED] scale-105"
                    : colour.isLight
                      ? "border-[#242020]/20 group-hover:scale-105 group-hover:border-[#641C32]"
                      : "border-transparent group-hover:scale-105"
                }`}
                style={{ backgroundColor: colour.hex }}
              >
                {active && (
                  <Check
                    className={`h-3.5 w-3.5 ${
                      colour.isLight ? "text-[#3D1020]" : "text-[#F8F4ED]"
                    }`}
                    strokeWidth={1.75}
                  />
                )}
              </span>
              <span
                className={`mt-1.5 text-[10px] leading-tight tracking-[0.04em] transition-colors ${
                  active
                    ? "text-[#3D1020] font-medium"
                    : "text-[#242020]/75 group-hover:text-[#641C32]"
                }`}
              >
                {colour.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
