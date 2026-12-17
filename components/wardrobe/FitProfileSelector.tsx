"use client";

import React from "react";
import { Check, Ruler } from "lucide-react";
import {
  FIT_SIZES,
  type FitProfile,
} from "@/lib/data/wardrobe";

interface FitProfileSelectorProps {
  fitProfile: FitProfile;
  onChange: (fitProfile: FitProfile) => void;
}

const MEASUREMENTS: Array<{
  key: "bustCm" | "waistCm" | "hipCm";
  label: string;
  min: number;
  max: number;
}> = [
  { key: "bustCm", label: "Bust", min: 74, max: 112 },
  { key: "waistCm", label: "Waist", min: 56, max: 96 },
  { key: "hipCm", label: "Hips", min: 82, max: 120 },
];

export function FitProfileSelector({
  fitProfile,
  onChange,
}: FitProfileSelectorProps) {
  const activeSize = FIT_SIZES.find((size) => size.id === fitProfile.size);

  const selectSize = (sizeId: string) => {
    const size = FIT_SIZES.find((item) => item.id === sizeId);
    if (!size) return;
    onChange({
      ...fitProfile,
      size: size.id,
      bustCm: size.bustCm,
      waistCm: size.waistCm,
      hipCm: size.hipCm,
    });
  };

  const updateMeasurement = (
    key: "bustCm" | "waistCm" | "hipCm",
    value: number
  ) => {
    onChange({ ...fitProfile, [key]: value, size: "custom" });
  };

  return (
    <div className="border-b border-[#E9DFD2] py-6">
      <div className="flex items-baseline justify-between gap-2">
        <h4 className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#3D1020]">
          B. Fit Profile
        </h4>
        <span className="inline-flex items-center gap-1 text-[11px] text-[#A58A8D]">
          <Ruler className="h-3 w-3" strokeWidth={1.4} />
          {activeSize ? activeSize.label : "Custom"}
        </span>
      </div>

      <p className="mt-1.5 text-[11px] font-light leading-relaxed text-[#242020]/65">
        The model and garment adapt to your measurements for a closer fit check.
      </p>

      <div className="mt-3 grid grid-cols-6 gap-1.5">
        {FIT_SIZES.map((size) => {
          const active = fitProfile.size === size.id;
          return (
            <button
              key={size.id}
              type="button"
              aria-pressed={active}
              onClick={() => selectSize(size.id)}
              className={`flex flex-col items-center justify-center border py-2 text-[10px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                active
                  ? "border-[#641C32] bg-[#3D1020] text-[#F8F4ED]"
                  : "border-[#E9DFD2] bg-white/45 text-[#3D1020] hover:border-[#641C32]/60"
              }`}
            >
              {active ? <Check className="h-3 w-3" strokeWidth={1.8} /> : null}
              <span className={active ? "mt-0.5" : ""}>{size.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 space-y-3">
        <label className="block">
          <span className="flex items-baseline justify-between text-[11px] text-[#242020]/75">
            <span className="uppercase tracking-[0.12em]">Height</span>
            <span className="tabular-nums text-[#641C32]">
              {fitProfile.heightCm} cm
            </span>
          </span>
          <input
            type="range"
            min={150}
            max={185}
            step={1}
            value={fitProfile.heightCm}
            onChange={(e) =>
              onChange({ ...fitProfile, heightCm: Number(e.target.value) })
            }
            className="mt-1.5 h-1 w-full cursor-pointer accent-[#641C32]"
            aria-label="Model height in centimetres"
          />
        </label>

        {MEASUREMENTS.map((measurement) => (
          <label key={measurement.key} className="block">
            <span className="flex items-baseline justify-between text-[11px] text-[#242020]/75">
              <span className="uppercase tracking-[0.12em]">
                {measurement.label}
              </span>
              <span className="tabular-nums text-[#641C32]">
                {fitProfile[measurement.key]} cm
              </span>
            </span>
            <input
              type="range"
              min={measurement.min}
              max={measurement.max}
              step={1}
              value={fitProfile[measurement.key]}
              onChange={(e) =>
                updateMeasurement(measurement.key, Number(e.target.value))
              }
              className="mt-1.5 h-1 w-full cursor-pointer accent-[#641C32]"
              aria-label={`${measurement.label} measurement in centimetres`}
            />
          </label>
        ))}
      </div>
    </div>
  );
}
