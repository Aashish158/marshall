"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import type { ModelPose } from "@/lib/data/wardrobe";

interface ModelPoseSelectorProps {
  poses: ModelPose[];
  selectedPoseId: string;
  onSelectPose: (id: string) => void;
  onReset: () => void;
}

export function ModelPoseSelector({
  poses,
  selectedPoseId,
  onSelectPose,
  onReset,
}: ModelPoseSelectorProps) {
  return (
    <div className="w-full max-w-md border-t border-[#E9DFD2] pt-4">
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
        <div
          role="group"
          aria-label="Select model pose"
          className="flex items-center gap-4 sm:gap-5"
        >
          {poses.map((pose) => {
            const active = pose.id === selectedPoseId;
            return (
              <button
                key={pose.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectPose(pose.id)}
                className={`relative py-1.5 text-[11px] font-sans uppercase tracking-[0.2em] transition-colors cursor-pointer ${
                  active
                    ? "text-[#3D1020] font-medium"
                    : "text-[#A58A8D] hover:text-[#641C32]"
                }`}
              >
                {pose.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 bottom-0 h-px bg-[#641C32] transition-transform duration-300 origin-left ${
                    active ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </button>
            );
          })}
        </div>

        <span aria-hidden="true" className="h-3.5 w-px bg-[#E9DFD2]" />

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 py-1.5 text-[11px] font-sans uppercase tracking-[0.2em] text-[#641C32] hover:text-[#3D1020] transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" strokeWidth={1.4} />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}
