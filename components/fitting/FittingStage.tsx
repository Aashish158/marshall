"use client";

import React, { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, useProgress } from "@react-three/drei";
import BridalFitCanvas, {
  type BridalFitCanvasProps,
} from "@/components/wardrobe/BridalFitCanvas";
import {
  isAssetDrivenFittingReady,
  VIRTUAL_FITTING_MANIFEST,
} from "@/lib/data/fittingRoom";
import AssetCharacter from "./AssetCharacter";
import {
  FittingOrbitControls,
  type ZoomCommand,
} from "./FittingOrbitControls";

export interface FittingStageProps extends BridalFitCanvasProps {
  collectionId: string;
  zoomCommand?: ZoomCommand | null;
}

interface ErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  failed: boolean;
}

class FittingErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    if (process.env.NODE_ENV !== "production") {
      console.error("Virtual fitting asset failed to load", error);
    }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function AssetLoadingIndicator() {
  const { active, progress, errors } = useProgress();
  if (!active && errors.length === 0) return null;

  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex -translate-y-1/2 justify-center"
      role="status"
      aria-live="polite"
    >
      <div className="border border-[#E9DFD2] bg-[#FDFBF7]/92 px-5 py-3 text-center backdrop-blur-sm">
        <p className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#641C32]">
          {errors.length > 0 ? "Restoring preview…" : "Loading fitting studio"}
        </p>
        <p className="mt-1 text-[11px] tabular-nums text-[#7A726D]">
          {Math.round(progress)}%
        </p>
      </div>
    </div>
  );
}

export default function FittingStage(props: FittingStageProps) {
  const garment = VIRTUAL_FITTING_MANIFEST.garments.find(
    (item) => item.collectionId === props.collectionId
  );
  const useAssets =
    isAssetDrivenFittingReady() && Boolean(garment?.url);

  const fallback = (
    <BridalFitCanvas
      skinHex={props.skinHex}
      fabricHex={props.fabricHex}
      accentHex={props.accentHex}
      silhouette={props.silhouette}
      lehengaStyle={props.lehengaStyle}
      dupattaStyle={props.dupattaStyle}
      sleeveDesign={props.sleeveDesign}
      embroidery={props.embroidery}
      jewellery={props.jewellery}
      fitProfile={props.fitProfile}
      accessories={props.accessories}
      viewAngle={props.viewAngle}
      autoRotate={props.autoRotate}
      showFitGuides={props.showFitGuides}
      transitionToken={props.transitionToken}
      zoomCommand={props.zoomCommand}
      onAngleChange={props.onAngleChange}
    />
  );

  if (!useAssets || !garment?.url) return fallback;

  return (
    <div className="relative h-full w-full">
      <AssetLoadingIndicator />
      <FittingErrorBoundary fallback={fallback}>
        <Canvas
          shadows="percentage"
          dpr={[1, 1.8]}
          camera={{ position: [0, 0.5, 5.6], fov: 33 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.82} />
          <hemisphereLight args={["#FFF7EA", "#8A7A6A", 0.5]} />
          <directionalLight position={[3, 5, 4]} intensity={1.3} castShadow />
          <directionalLight
            position={[-4, 3, 2]}
            intensity={0.5}
            color="#FFE7CF"
          />
          <Suspense fallback={null}>
            <AssetCharacter
              character={VIRTUAL_FITTING_MANIFEST.character}
              garment={garment}
              accessories={props.accessories}
              transitionToken={props.transitionToken}
            />
            <ContactShadows
              position={[0, -0.93, 0]}
              opacity={0.3}
              scale={4.6}
              blur={2.5}
              far={2.4}
              color="#5A4638"
            />
          </Suspense>
          <FittingOrbitControls
            viewAngle={props.viewAngle}
            autoRotate={props.autoRotate}
            zoomCommand={props.zoomCommand}
            onAngleChange={props.onAngleChange}
          />
        </Canvas>
      </FittingErrorBoundary>
    </div>
  );
}
