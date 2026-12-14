"use client";

import React from "react";
import type { ModelPose } from "@/lib/data/wardrobe";
import { ModelPoseSelector } from "./ModelPoseSelector";

interface BridalModelStageProps {
  poses: ModelPose[];
  selectedPoseId: string;
  onSelectPose: (id: string) => void;
  onReset: () => void;
}

export function BridalModelStage({
  poses,
  selectedPoseId,
  onSelectPose,
  onReset,
}: BridalModelStageProps) {
  return (
    <div className="flex flex-col items-center justify-between h-full">
      {/* Top Editorial Stage Label */}
      <div className="text-center">
        <p className="text-[11px] font-sans uppercase tracking-[0.24em] text-[#641C32]">
          Your Bridal Look
        </p>
        <p className="mt-1 text-[11px] font-light tracking-[0.06em] text-[#A58A8D]">
          Atelier Model · Pose Preview
        </p>
      </div>

      {/* Borderless Central Model Presentation */}
      <div
        className="relative my-4 flex w-full flex-1 items-center justify-center min-h-[430px] sm:min-h-[500px] lg:min-h-[560px] xl:min-h-[620px]"
        style={{
          background:
            "radial-gradient(ellipse 68% 72% at 50% 48%, #FDFBF7 0%, #F8F4ED 76%)",
        }}
      >
        <div className="relative h-[420px] sm:h-[490px] lg:h-[550px] xl:h-[610px] w-full max-w-[440px]">
          {poses.map((pose) => {
            const isActive = pose.id === selectedPoseId;
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={pose.id}
                src={pose.image}
                alt={pose.alt}
                width={600}
                height={900}
                loading="eager"
                className={`absolute inset-0 h-full w-full object-contain object-center transition-opacity duration-500 ease-out select-none pointer-events-none ${
                  isActive ? "opacity-100 z-10" : "opacity-0 z-0"
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Restrained Pose & Reset Controls */}
      <ModelPoseSelector
        poses={poses}
        selectedPoseId={selectedPoseId}
        onSelectPose={onSelectPose}
        onReset={onReset}
      />
    </div>
  );
}
