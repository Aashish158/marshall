"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  useProgress,
} from "@react-three/drei";
import * as THREE from "three";
import { Box, Rotate3D, Sparkles } from "lucide-react";
import {
  AVATAR_ASSET_CONFIG,
  BRIDAL_COLLECTIONS,
  getRequiredCollectionUrls,
  type BridalAccessoryKey,
  type BridalDressCollection,
  type GarmentPieceKey,
} from "@/data/bridal-collections";
import {
  AVATAR_SKIN_TONES,
  CAMERA_PRESET_ANGLES,
  useWardrobeStore,
} from "@/lib/store/wardrobeStore";
import Avatar, { type AvatarRigInfo } from "./Avatar";
import GarmentLoader, { preloadDressCollection } from "./GarmentLoader";
import ClothAnimation from "./ClothAnimation";
import Accessories from "./Accessories";
import ModelControls from "./ModelControls";

class SceneErrorBoundary extends React.Component<
  {
    onError: () => void;
    children: React.ReactNode;
  },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function StudioLoaderOverlay() {
  const { active, progress, errors } = useProgress();
  if (!active && errors.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute inset-x-0 top-1/2 z-20 flex -translate-y-1/2 justify-center px-4"
    >
      <div className="border border-[#E9DFD2] bg-[#FDFBF7]/92 px-6 py-3.5 text-center backdrop-blur-sm">
        <p className="text-[10px] font-sans uppercase tracking-[0.22em] text-[#641C32]">
          {errors.length > 0
            ? "Unable to load 3D model asset"
            : "Loading 3D couture studio"}
        </p>
        <p className="mt-1 text-[11px] tabular-nums text-[#7A726D]">
          {Math.round(progress)}%
        </p>
      </div>
    </div>
  );
}

function EditorialFallbackStage({
  collection,
  reason,
}: {
  collection: BridalDressCollection;
  reason: "missing-assets" | "no-webgl" | "load-error";
}) {
  const missingUrls = [
    ...(AVATAR_ASSET_CONFIG.assetsAvailable
      ? []
      : [AVATAR_ASSET_CONFIG.modelUrl]),
    ...getRequiredCollectionUrls(collection),
  ];

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#F4EEE4]">
      <div className="relative h-full w-full">
        <Image
          src={collection.fallbackImage}
          alt={collection.fallbackAlt}
          fill
          loading="eager"
          sizes="(max-width: 1024px) 100vw, 48vw"
          className="object-cover object-top"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#240B14]/80 via-transparent to-[#240B14]/20"
        />
      </div>

      <div className="absolute inset-x-4 bottom-4 z-10 border border-[#C6A56B]/40 bg-[#FDFBF7]/92 p-4 text-[#242020] backdrop-blur-sm sm:inset-x-6 sm:bottom-6 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-sans uppercase tracking-[0.2em] text-[#641C32]">
              <Box className="h-3.5 w-3.5" strokeWidth={1.5} />
              {reason === "no-webgl"
                ? "WebGL Unavailable · Editorial View"
                : reason === "load-error"
                  ? "3D Asset Unavailable · Editorial Fallback"
                  : "Awaiting Production 3D GLB Assets"}
            </p>
            <h3 className="mt-1 font-editorial text-xl font-light text-[#3D1020]">
              {collection.name}
            </h3>
            <p className="mt-1 text-xs font-light leading-relaxed text-[#242020]/75">
              {reason === "no-webgl"
                ? "Your browser does not currently expose WebGL 3D rendering. Showing the verified studio garment photograph."
                : "Photorealistic virtual fitting requires the Character Creator 5 / Marvelous Designer / Blender GLB assets below. Primitive shapes are intentionally disabled."}
            </p>
          </div>
        </div>

        {reason !== "no-webgl" && (
          <div className="mt-3 border-t border-[#E9DFD2] pt-2.5">
            <p className="text-[10px] font-sans uppercase tracking-[0.16em] text-[#A58A8D]">
              Required external assets for this silhouette:
            </p>
            <ul className="mt-1.5 grid grid-cols-1 gap-1 text-[11px] font-mono text-[#3D1020]/85 sm:grid-cols-2">
              {missingUrls.map((url) => (
                <li key={url} className="truncate">
                  public{url}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export function WardrobeScene() {
  const {
    selectedCollectionId,
    displayedCollectionId,
    selectedColourId,
    selectedSkinToneId,
    heightCm,
    enabledPieces,
    accessories,
    animationState,
    cameraPreset,
    autoRotate,
    zoomStep,
    commitDisplayedCollection,
    setAnimationState,
  } = useWardrobeStore();

  const [webglAvailable, setWebglAvailable] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const [avatarRig, setAvatarRig] = useState<AvatarRigInfo | null>(null);
  const [liveAngleRad, setLiveAngleRad] = useState(0);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const supported = Boolean(
        canvas.getContext("webgl2") ||
          canvas.getContext("webgl") ||
          canvas.getContext("experimental-webgl")
      );
      setWebglAvailable(supported);
    } catch {
      setWebglAvailable(false);
    }

    const updateDeviceProfile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    updateDeviceProfile();
    window.addEventListener("resize", updateDeviceProfile);
    return () => window.removeEventListener("resize", updateDeviceProfile);
  }, []);

  const selectedCollection = useMemo(
    () =>
      BRIDAL_COLLECTIONS.find((item) => item.id === selectedCollectionId) ??
      BRIDAL_COLLECTIONS[0],
    [selectedCollectionId]
  );

  const displayedCollection = useMemo(
    () =>
      BRIDAL_COLLECTIONS.find((item) => item.id === displayedCollectionId) ??
      selectedCollection,
    [displayedCollectionId, selectedCollection]
  );

  const activeSkinTone = useMemo(
    () =>
      AVATAR_SKIN_TONES.find((t) => t.id === selectedSkinToneId) ??
      AVATAR_SKIN_TONES[3],
    [selectedSkinToneId]
  );

  const activeColour = useMemo(
    () =>
      displayedCollection.availableColours.find(
        (c) => c.id === selectedColourId
      ) ?? displayedCollection.availableColours[0],
    [displayedCollection.availableColours, selectedColourId]
  );

  // Preload next dress GLBs on desktop once assets are available
  useEffect(() => {
    if (isMobile) return;
    const currentIndex = BRIDAL_COLLECTIONS.findIndex(
      (item) => item.id === selectedCollection.id
    );
    const nextCollection =
      BRIDAL_COLLECTIONS[(currentIndex + 1) % BRIDAL_COLLECTIONS.length];
    if (nextCollection?.assetsAvailable) {
      preloadDressCollection(nextCollection);
    }
  }, [isMobile, selectedCollection.id]);

  // Reset error flag whenever the customer switches outfits
  useEffect(() => {
    setSceneFailed(false);
  }, [selectedCollectionId]);

  const handlePieceError = useCallback(
    (_piece: GarmentPieceKey, error: unknown) => {
      if (process.env.NODE_ENV !== "production") {
        console.error("Failed to load bridal garment piece GLB:", error);
      }
      setSceneFailed(true);
    },
    []
  );

  const handleAccessoryError = useCallback(
    (_key: BridalAccessoryKey, error: unknown) => {
      if (process.env.NODE_ENV !== "production") {
        console.error("Failed to load bridal accessory GLB:", error);
      }
    },
    []
  );

  const assetsReady =
    AVATAR_ASSET_CONFIG.assetsAvailable && displayedCollection.assetsAvailable;

  if (!webglAvailable) {
    return (
      <EditorialFallbackStage
        collection={selectedCollection}
        reason="no-webgl"
      />
    );
  }

  if (!assetsReady || sceneFailed) {
    return (
      <EditorialFallbackStage
        collection={selectedCollection}
        reason={sceneFailed ? "load-error" : "missing-assets"}
      />
    );
  }

  const targetAzimuth = CAMERA_PRESET_ANGLES[cameraPreset];
  const displayDegrees = Math.round(
    (((liveAngleRad * 180) / Math.PI) % 360 + 360) % 360
  );

  // Use mobile LOD1 avatar model when configured and on mobile viewport
  const avatarSpec =
    isMobile && AVATAR_ASSET_CONFIG.lodModelUrl
      ? { ...AVATAR_ASSET_CONFIG, modelUrl: AVATAR_ASSET_CONFIG.lodModelUrl }
      : AVATAR_ASSET_CONFIG;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#F8F4ED]">
      <StudioLoaderOverlay />

      <div className="pointer-events-none absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 border border-[#E9DFD2] bg-[#FDFBF7]/85 px-2.5 py-1.5 text-[10px] font-sans uppercase tracking-[0.16em] text-[#641C32] backdrop-blur-sm">
        <Rotate3D className="h-3 w-3" strokeWidth={1.5} />
        360° Studio Fit
      </div>

      <div className="pointer-events-none absolute right-4 top-4 z-10 flex items-center gap-2 border border-[#E9DFD2] bg-[#FDFBF7]/85 px-2.5 py-1.5 text-[10px] font-sans tabular-nums tracking-[0.14em] text-[#7A726D] backdrop-blur-sm">
        {animationState !== "idle" && (
          <span className="inline-flex items-center gap-1 text-[#641C32]">
            <Sparkles className="h-3 w-3" strokeWidth={1.5} />
            Fitting…
          </span>
        )}
        <span>{displayDegrees}°</span>
      </div>

      <SceneErrorBoundary onError={() => setSceneFailed(true)}>
        <Canvas
          shadows="percentage"
          dpr={isMobile ? [1, 1.35] : [1, 1.8]}
          camera={{ position: [0, 1.05, 3.1], fov: 35, near: 0.1, far: 30 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.04,
          }}
        >
          <ambientLight intensity={0.45} />
          <hemisphereLight args={["#FFF8EE", "#8A7765", 0.55]} />
          <directionalLight
            position={[2.8, 4.2, 3.2]}
            intensity={1.5}
            castShadow
            shadow-mapSize-width={isMobile ? 1024 : 2048}
            shadow-mapSize-height={isMobile ? 1024 : 2048}
            shadow-bias={-0.0002}
          />
          <directionalLight
            position={[-3.2, 2.6, 1.8]}
            intensity={0.65}
            color="#FFE7D1"
          />
          <directionalLight
            position={[0.5, 2.8, -3.5]}
            intensity={0.85}
            color="#FFF2DF"
          />

          <Suspense fallback={null}>
            <Environment resolution={256} frames={1}>
              <Lightformer
                form="rect"
                intensity={1.6}
                color="#FFF8EE"
                scale={[5, 4, 1]}
                position={[2.5, 2.4, 3]}
                target={[0, 1, 0]}
              />
              <Lightformer
                form="rect"
                intensity={0.9}
                color="#F4E2CC"
                scale={[4, 4, 1]}
                position={[-3, 1.8, 1]}
                target={[0, 1, 0]}
              />
              <Lightformer
                form="ring"
                intensity={0.8}
                color="#FFFDF8"
                scale={[3, 3, 1]}
                position={[0, 3.5, -2.5]}
                target={[0, 1, 0]}
              />
            </Environment>

            <ClothAnimation
              selectedCollectionId={selectedCollection.id}
              displayedCollectionId={displayedCollection.id}
              animationState={animationState}
              onCommitCollection={commitDisplayedCollection}
              onAnimationStateChange={setAnimationState}
              turntableAngle={liveAngleRad}
            >
              <Avatar
                spec={avatarSpec}
                heightCm={heightCm}
                skinTintHex={activeSkinTone.hex}
                animationState={animationState}
                onRigReady={setAvatarRig}
                onLoadError={() => setSceneFailed(true)}
              />

              <GarmentLoader
                collection={displayedCollection}
                enabledPieces={enabledPieces}
                avatarRig={avatarRig}
                animationState={animationState}
                colourVariantHex={activeColour?.hex}
                onPieceError={handlePieceError}
              />

              <Accessories
                selection={accessories}
                compatibleAccessories={displayedCollection.compatibleAccessories}
                avatarRig={avatarRig}
                onAccessoryError={handleAccessoryError}
              />
            </ClothAnimation>

            <ContactShadows
              position={[0, 0, 0]}
              opacity={0.34}
              scale={3.6}
              blur={2.4}
              far={2.2}
              color="#4A382C"
            />
          </Suspense>

          <ModelControls
            targetAzimuth={targetAzimuth}
            autoRotate={autoRotate}
            zoomCommand={zoomStep}
            onAngleChange={setLiveAngleRad}
          />
        </Canvas>
      </SceneErrorBoundary>

      <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-sans uppercase tracking-[0.18em] text-[#A58A8D]">
        Drag to rotate 360° · Pinch or scroll to zoom
      </p>
    </div>
  );
}

export default WardrobeScene;
