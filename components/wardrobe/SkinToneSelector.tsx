"use client";

import React from "react";
import type { SkinToneOption } from "@/lib/data/wardrobe";

interface SkinToneSelectorProps {
  skinTones: SkinToneOption[];
  selectedSkinToneId: string;
  onSelectSkinTone: (id: string) => void;
}

export function SkinToneSelector({
  skinTones,
  selectedSkinToneId,
  onSelectSkinTone,
}: SkinToneSelectorProps) {
  const activeTone =
    skinTones.find((t) => t.id === selectedSkinToneId) ?? skinTones[0];

  return (
    <div className="pb-6 border-b border-[#E9DFD2]">
      <div className="flex items-baseline justify-between gap-2">
        <h4 className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#3D1020]">
          A. Skin Tone Selection
        </h4>
        <span className="text-[11px] text-[#A58A8D]">{activeTone.name}</span>
      </div>

      <div
        role="radiogroup"
        aria-label="Skin tone styling preference"
        className="mt-3.5 flex flex-wrap items-center gap-3 sm:justify-between"
      >
        {skinTones.map((tone) => {
          const active = tone.id === selectedSkinToneId;
          return (
            <button
              key={tone.id}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`Skin tone preference: ${tone.name}`}
              title={tone.name}
              onClick={() => onSelectSkinTone(tone.id)}
              className={`h-7 w-7 rounded-full border transition-all duration-200 cursor-pointer ${
                active
                  ? "border-[#641C32] ring-1 ring-[#641C32] ring-offset-2 ring-offset-[#F8F4ED] scale-105"
                  : "border-[#242020]/15 hover:scale-105 hover:border-[#641C32]/60"
              }`}
              style={{ backgroundColor: tone.hex }}
            />
          );
        })}
      </div>
    </div>
  );
}
