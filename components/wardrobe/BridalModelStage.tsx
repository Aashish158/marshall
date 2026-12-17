"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Rotate3D } from "lucide-react";
import type {
  BridalSilhouette,
  BridalWardrobeState,
  ModelPose,
} from "@/lib/data/wardrobe";
import type { ZoomCommand } from "@/components/fitting/FittingOrbitControls";
import { ModelPoseSelector } from "./ModelPoseSelector";

const FittingStage = dynamic(() => import("@/components/fitting/FittingStage"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <p className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#7A726D]">
        Preparing virtual fitting studio…
      </p>
    </div>
  ),
});

interface BridalModelStageProps {
  poses: ModelPose[];
  state: BridalWardrobeState;
  skinHex: string;
  fabricHex: string;
  accentHex: string;
  silhouette: BridalSilhouette;
  onSelectPose: (id: string) => void;
  onAngleChange: (radians: number) => void;
  onReset: () => void;
}

export function BridalModelStage({
  poses,
  state,
  skinHex,
  fabricHex,
  accentHex,
  silhouette,
  onSelectPose,
  onAngleChange,
  onReset,
}: BridalModelStageProps) {
  const [autoRotate, setAutoRotate] = useState(false);
  const [showFitGuides, setShowFitGuides] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const [zoomCommand, setZoomCommand] = useState<ZoomCommand | null>(null);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      setWebgl(
        Boolean(
          canvas.getContext("webgl") || canvas.getContext("experimental-webgl")
        )
      );
    } catch {
      setWebgl(false);
    }
  }, []);

  const fallbackPose =
    poses.find((pose) => pose.id === state.selectedPose) ?? poses[0];

  const outfitSignature = [
    state.selectedCollection,
    state.selectedOutfitColour,
    state.lehengaStyle,
    state.dupattaStyle,
    state.sleeveDesign,
    state.embroidery,
    state.jewellery,
  ].join("|");

  const requestZoom = (direction: "in" | "out" | "reset") => {
    setZoomCommand({ id: Date.now(), direction });
  };

  const handleReset = () => {
    setAutoRotate(false);
    setShowFitGuides(false);
    requestZoom("reset");
    onReset();
  };

  return (
    <div className="flex h-full flex-col items-center justify-between">
      <div className="text-center">
        <p className="text-[11px] font-sans uppercase tracking-[0.24em] text-[#641C32]">
          Your Bridal Look
        </p>
        <p className="mt-1 text-[11px] font-light tracking-[0.06em] text-[#A58A8D]">
          Virtual Fitting Studio · 360° Fit Check
        </p>
      </div>

      <div
        className="relative my-4 flex w-full flex-1 items-center justify-center overflow-hidden min-h-[450px] sm:min-h-[510px] lg:min-h-[560px] xl:min-h-[620px]"
        style={{
          background:
            "radial-gradient(ellipse 68% 72% at 50% 48%, #FDFBF7 0%, #F8F4ED 76%)",
        }}
      >
        <div className="relative h-full w-full max-w-[520px]">
          {webgl ? (
            <FittingStage
              collectionId={state.selectedCollection}
              skinHex={skinHex}
              fabricHex={fabricHex}
              accentHex={accentHex}
              silhouette={silhouette}
              lehengaStyle={state.lehengaStyle}
              dupattaStyle={state.dupattaStyle}
              sleeveDesign={state.sleeveDesign}
              embroidery={state.embroidery}
              jewellery={state.jewellery}
              accessories={state.accessories}
              fitProfile={state.fitProfile}
              viewAngle={(state.viewAngle * Math.PI) / 180}
              autoRotate={autoRotate}
              showFitGuides={showFitGuides}
              transitionToken={outfitSignature}
              zoomCommand={zoomCommand}
              onAngleChange={onAngleChange}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={fallbackPose.image}
              alt={fallbackPose.alt}
              className="h-full w-full object-contain object-center select-none"
            />
          )}
        </div>

        <div className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-1.5 border border-[#E9DFD2] bg-[#FDFBF7]/80 px-2.5 py-1.5 text-[10px] font-sans uppercase tracking-[0.16em] text-[#641C32] backdrop-blur-sm sm:left-6 sm:top-6">
          <Rotate3D className="h-3 w-3" strokeWidth={1.5} />
          360° Fit Check
        </div>

        <div className="pointer-events-none absolute right-4 top-4 border border-[#E9DFD2] bg-[#FDFBF7]/80 px-2.5 py-1.5 text-[10px] font-sans tabular-nums tracking-[0.14em] text-[#7A726D] backdrop-blur-sm sm:right-6 sm:top-6">
          {Math.round(((state.viewAngle % 360) + 360) % 360)}°
        </div>

        <p className="pointer-events-none absolute left-4 top-[52px] text-[9px] font-sans uppercase tracking-[0.14em] text-[#B98287] sm:left-6">
          Procedural preview · GLB-ready
        </p>

        <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-sans uppercase tracking-[0.18em] text-[#A58A8D] sm:bottom-5">
          Drag to rotate · Scroll to zoom
        </p>
      </div>

      <ModelPoseSelector
        poses={poses}
        selectedPoseId={state.selectedPose}
        autoRotate={autoRotate}
        showFitGuides={showFitGuides}
        onSelectPose={onSelectPose}
        onToggleAutoRotate={() => setAutoRotate((prev) => !prev)}
        onToggleFitGuides={() => setShowFitGuides((prev) => !prev)}
        onZoom={requestZoom}
        onReset={handleReset}
      />
    </div>
  );
}
