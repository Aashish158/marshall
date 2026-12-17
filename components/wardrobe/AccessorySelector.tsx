"use client";

import React from "react";
import { Check } from "lucide-react";
import type {
  AccessoryKey,
  AccessorySelection,
} from "@/lib/data/wardrobe";

interface AccessorySelectorProps {
  selection: AccessorySelection;
  onChange: (key: AccessoryKey, enabled: boolean) => void;
}

const ACCESSORIES: Array<{ key: AccessoryKey; label: string }> = [
  { key: "dupatta", label: "Dupatta" },
  { key: "veil", label: "Bridal Veil" },
  { key: "necklace", label: "Necklace" },
  { key: "earrings", label: "Earrings" },
  { key: "bangles", label: "Bangles" },
  { key: "maangTikka", label: "Maang Tikka" },
  { key: "waistBelt", label: "Waist Belt" },
  { key: "shoes", label: "Bridal Shoes" },
];

export function AccessorySelector({
  selection,
  onChange,
}: AccessorySelectorProps) {
  return (
    <div className="border-b border-[#E9DFD2] py-6">
      <h4 className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#3D1020]">
        E. Bridal Accessories
      </h4>
      <p className="mt-1.5 text-[11px] font-light leading-relaxed text-[#242020]/65">
        Add or remove each piece independently on the model.
      </p>

      <div className="mt-3 grid grid-cols-2 gap-1.5">
        {ACCESSORIES.map((accessory) => {
          const active = selection[accessory.key];
          return (
            <button
              key={accessory.key}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(accessory.key, !active)}
              className={`flex items-center justify-between gap-2 border px-2.5 py-2 text-left text-[10px] uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                active
                  ? "border-[#641C32] bg-[#641C32]/8 text-[#641C32]"
                  : "border-[#E9DFD2] bg-white/45 text-[#242020]/65 hover:border-[#641C32]/60"
              }`}
            >
              <span className="min-w-0 truncate">{accessory.label}</span>
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center border ${
                  active
                    ? "border-[#641C32] bg-[#641C32] text-[#F8F4ED]"
                    : "border-[#E9DFD2]"
                }`}
              >
                {active ? (
                  <Check className="h-2.5 w-2.5" strokeWidth={2} />
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
