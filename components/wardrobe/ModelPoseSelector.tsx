"use client";

import React from "react";
import { Pause, Play, RotateCcw, Ruler, ZoomIn, ZoomOut } from "lucide-react";
import type { ModelPose } from "@/lib/data/wardrobe";

interface ModelPoseSelectorProps {
  poses: ModelPose[];
  selectedPoseId: string;
  autoRotate: boolean;
  showFitGuides: boolean;
  onSelectPose: (id: string) => void;
  onToggleAutoRotate: () => void;
  onToggleFitGuides: () => void;
  onZoom: (direction: "in" | "out") => void;
  onReset: () => void;
}

export function ModelPoseSelector({
  poses,
  selectedPoseId,
  autoRotate,
  showFitGuides,
  onSelectPose,
  onToggleAutoRotate,
  onToggleFitGuides,
  onZoom,
  onReset,
}: ModelPoseSelectorProps) {
  return (
    <div className="w-full max-w-xl border-t border-[#E9DFD2] pt-4">
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
        <div
          role="group"
          aria-label="Select model view"
          className="flex items-center gap-3 sm:gap-4"
        >
          {poses.map((pose) => {
            const active = pose.id === selectedPoseId;
            return (
              <button
                key={pose.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectPose(pose.id)}
                className={`relative py-1.5 text-[11px] font-sans uppercase tracking-[0.18em] transition-colors cursor-pointer ${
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

        <span aria-hidden="true" className="hidden h-3.5 w-px bg-[#E9DFD2] sm:block" />

        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            aria-pressed={autoRotate}
            onClick={onToggleAutoRotate}
            className={`inline-flex items-center gap-1.5 py-1.5 text-[11px] font-sans uppercase tracking-[0.16em] transition-colors cursor-pointer ${
              autoRotate
                ? "text-[#641C32]"
                : "text-[#A58A8D] hover:text-[#641C32]"
            }`}
          >
            {autoRotate ? (
              <Pause className="h-3 w-3" strokeWidth={1.5} />
            ) : (
              <Play className="h-3 w-3" strokeWidth={1.5} />
            )}
            <span>{autoRotate ? "Stop 360°" : "Play 360°"}</span>
          </button>

          <button
            type="button"
            aria-pressed={showFitGuides}
            onClick={onToggleFitGuides}
            className={`inline-flex items-center gap-1.5 py-1.5 text-[11px] font-sans uppercase tracking-[0.16em] transition-colors cursor-pointer ${
              showFitGuides
                ? "text-[#641C32]"
                : "text-[#A58A8D] hover:text-[#641C32]"
            }`}
          >
            <Ruler className="h-3 w-3" strokeWidth={1.5} />
            <span>Fit Guides</span>
          </button>

          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => onZoom("in")}
            className="flex h-7 w-7 items-center justify-center border border-[#E9DFD2] text-[#641C32] transition-colors hover:border-[#641C32] cursor-pointer"
          >
            <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.4} />
          </button>

          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => onZoom("out")}
            className="flex h-7 w-7 items-center justify-center border border-[#E9DFD2] text-[#641C32] transition-colors hover:border-[#641C32] cursor-pointer"
          >
            <ZoomOut className="h-3.5 w-3.5" strokeWidth={1.4} />
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 py-1.5 text-[11px] font-sans uppercase tracking-[0.16em] text-[#641C32] hover:text-[#3D1020] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.4} />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}
