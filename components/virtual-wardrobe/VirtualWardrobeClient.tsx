"use client";

import React, { useMemo } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Pause,
  Play,
  RotateCcw,
  ShoppingBag,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  ACCESSORY_ASSET_CONFIG,
  BRIDAL_COLLECTIONS,
  GARMENT_PIECE_LABELS,
  type GarmentPieceKey,
} from "@/data/bridal-collections";
import { useAtelier } from "@/lib/context/AtelierContext";
import {
  AVATAR_SKIN_TONES,
  useWardrobeStore,
  type CameraPresetKey,
} from "@/lib/store/wardrobeStore";

const WardrobeScene = dynamic(
  () => import("@/components/virtual-wardrobe/WardrobeScene"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#F4EEE4]">
        <p className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#7A726D]">
          Preparing 3D Bridal Fitting Room…
        </p>
      </div>
    ),
  }
);

const CAMERA_PRESETS: Array<{ key: CameraPresetKey; label: string }> = [
  { key: "front", label: "Front" },
  { key: "right", label: "Right" },
  { key: "back", label: "Back" },
  { key: "left", label: "Left" },
];

export function VirtualWardrobeClient() {
  const { addToBag, openDrawer } = useAtelier();
  const {
    selectedCollectionId,
    selectedColourId,
    selectedSize,
    selectedSkinToneId,
    heightCm,
    enabledPieces,
    accessories,
    cameraPreset,
    autoRotate,
    selectCollection,
    selectColour,
    selectSize,
    selectSkinTone,
    setHeightCm,
    togglePiece,
    toggleAccessory,
    setCameraPreset,
    setAutoRotate,
    requestZoom,
    resetWardrobe,
  } = useWardrobeStore();

  const selectedCollection = useMemo(
    () =>
      BRIDAL_COLLECTIONS.find((item) => item.id === selectedCollectionId) ??
      BRIDAL_COLLECTIONS[0],
    [selectedCollectionId]
  );

  const selectedColour = useMemo(
    () =>
      selectedCollection.availableColours.find(
        (c) => c.id === selectedColourId
      ) ?? selectedCollection.availableColours[0],
    [selectedCollection.availableColours, selectedColourId]
  );

  const pieceLabels = GARMENT_PIECE_LABELS[selectedCollection.silhouette];

  const handleAddSelectedToBag = () => {
    const activePieces = (Object.keys(enabledPieces) as GarmentPieceKey[])
      .filter((key) => enabledPieces[key])
      .map((key) => pieceLabels[key])
      .join(", ");

    const activeAccessories = selectedCollection.compatibleAccessories
      .filter((key) => accessories[key])
      .map((key) => ACCESSORY_ASSET_CONFIG[key].label)
      .join(", ");

    addToBag({
      slug: selectedCollection.lookSlug,
      size:
        selectedSize === "Custom"
          ? "Custom Atelier Measurements"
          : selectedSize,
      note: [
        `${selectedCollection.productId} · ${selectedCollection.name}`,
        selectedColour ? `Colour: ${selectedColour.name}` : "",
        activePieces ? `Pieces: ${activePieces}` : "",
        activeAccessories ? `Accessories: ${activeAccessories}` : "",
      ]
        .filter(Boolean)
        .join(" | "),
    });
    openDrawer("bag");
  };

  return (
    <section className="min-h-screen bg-[#F8F4ED] text-[#242020] pt-28 pb-20 sm:pt-32 lg:pb-28">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <header className="border-b border-[#E9DFD2] pb-8 lg:pb-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[11px] font-sans uppercase tracking-[0.24em] text-[#B98287]">
                Marshall Marsala · Virtual Fitting Room
              </p>
              <h1 className="mt-2 font-editorial text-[clamp(2.2rem,3.6vw,3.3rem)] font-light leading-[1.08] text-[#3D1020]">
                Photorealistic Digital{" "}
                <em className="italic font-normal">Bridal Try-On</em>
              </h1>
            </div>
            <p className="max-w-md text-xs font-light leading-relaxed text-[#242020]/75 sm:text-sm">
              Modular couture garments crafted for external Character Creator 5,
              Marvelous Designer, and Blender GLB assets with 360° studio
              inspection and direct couture bag integration.
            </p>
          </div>
          <div className="mt-5 h-px w-12 bg-[#C6A56B]" />
        </header>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[26%_46%_28%] lg:gap-0">
          {/* Left Column: Bridal Outfit Selection & Modular Garment Layers */}
          <aside className="order-2 border-t border-[#E9DFD2] pt-8 lg:order-1 lg:border-t-0 lg:border-r lg:pr-8 lg:pt-0">
            <h2 className="text-[11px] font-sans uppercase tracking-[0.22em] text-[#3D1020]">
              1. Select Bridal Outfit
            </h2>
            <p className="mt-1 text-xs font-light text-[#242020]/70">
              Each silhouette loads separate blouse, skirt/drape, and dupatta
              meshes.
            </p>

            <div className="mt-5 space-y-3">
              {BRIDAL_COLLECTIONS.map((item) => {
                const active = item.id === selectedCollection.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectCollection(item.id)}
                    aria-pressed={active}
                    className={`flex w-full items-start gap-3.5 border p-3 text-left transition-colors cursor-pointer ${
                      active
                        ? "border-[#641C32] bg-[#FDFBF7]"
                        : "border-[#E9DFD2] bg-white/40 hover:border-[#641C32]/60"
                    }`}
                  >
                    <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-[#E9DFD2]">
                      <Image
                        src={item.fallbackImage}
                        alt={item.fallbackAlt}
                        fill
                        sizes="64px"
                        className="object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-sans uppercase tracking-[0.16em] text-[#A58A8D]">
                          {item.productId} · {item.silhouette}
                        </span>
                        {active && (
                          <span className="inline-flex h-4 w-4 items-center justify-center bg-[#641C32] text-[#F8F4ED]">
                            <Check className="h-2.5 w-2.5" strokeWidth={2} />
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 font-editorial text-lg font-light text-[#3D1020] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] font-light text-[#242020]/70 truncate">
                        {item.fabric}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#641C32]">
                        NPR {item.priceNpr.toLocaleString("en-NP")}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Colour Variant Selector */}
            <div className="mt-7 border-t border-[#E9DFD2] pt-6">
              <h3 className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#3D1020]">
                2. Colourway &amp; Weave
              </h3>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {selectedCollection.availableColours.map((colour) => {
                  const active = colour.id === selectedColour?.id;
                  return (
                    <button
                      key={colour.id}
                      type="button"
                      onClick={() => selectColour(colour.id)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-2 border px-3 py-1.5 text-[11px] transition-colors cursor-pointer ${
                        active
                          ? "border-[#641C32] bg-[#3D1020] text-[#F8F4ED]"
                          : "border-[#E9DFD2] bg-white/50 text-[#242020] hover:border-[#641C32]/60"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-3 w-3 rounded-full border border-black/15"
                        style={{ backgroundColor: colour.hex }}
                      />
                      <span>{colour.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Modular Piece Toggles */}
            <div className="mt-6 border-t border-[#E9DFD2] pt-6">
              <h3 className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#3D1020]">
                3. Modular Garment Layers
              </h3>
              <div className="mt-3 space-y-2">
                {(["blouse", "skirt", "dupatta"] as GarmentPieceKey[]).map(
                  (pieceKey) => {
                    const enabled = enabledPieces[pieceKey];
                    return (
                      <button
                        key={pieceKey}
                        type="button"
                        aria-pressed={enabled}
                        onClick={() => togglePiece(pieceKey)}
                        className={`flex w-full items-center justify-between border px-3 py-2 text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                          enabled
                            ? "border-[#641C32] bg-[#641C32]/8 text-[#641C32]"
                            : "border-[#E9DFD2] bg-white/40 text-[#242020]/60"
                        }`}
                      >
                        <span>{pieceLabels[pieceKey]}</span>
                        <span className="text-[10px]">
                          {enabled ? "Mounted" : "Removed"}
                        </span>
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          </aside>

          {/* Center Stage: 360° 3D Fitting Studio */}
          <div className="order-1 flex flex-col items-center lg:order-2 lg:px-8">
            <div className="relative aspect-[3/4] w-full max-w-[540px] border border-[#E9DFD2] bg-[#F4EEE4] min-h-[480px] sm:min-h-[560px]">
              <WardrobeScene />
            </div>

            {/* 360° Viewpoint & Zoom Controls */}
            <div className="mt-4 flex w-full max-w-[540px] flex-wrap items-center justify-between gap-3 border-t border-[#E9DFD2] pt-4">
              <div className="flex items-center gap-3">
                {CAMERA_PRESETS.map((preset) => {
                  const active = cameraPreset === preset.key && !autoRotate;
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => setCameraPreset(preset.key)}
                      aria-pressed={active}
                      className={`py-1 text-[11px] font-sans uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                        active
                          ? "border-b border-[#641C32] text-[#3D1020] font-medium"
                          : "text-[#A58A8D] hover:text-[#641C32]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoRotate(!autoRotate)}
                  aria-pressed={autoRotate}
                  className="inline-flex items-center gap-1.5 border border-[#E9DFD2] px-2.5 py-1.5 text-[10px] font-sans uppercase tracking-[0.14em] text-[#641C32] hover:border-[#641C32] cursor-pointer"
                >
                  {autoRotate ? (
                    <Pause className="h-3 w-3" strokeWidth={1.5} />
                  ) : (
                    <Play className="h-3 w-3" strokeWidth={1.5} />
                  )}
                  <span>{autoRotate ? "Pause" : "360°"}</span>
                </button>

                <button
                  type="button"
                  aria-label="Zoom in"
                  onClick={() => requestZoom("in")}
                  className="flex h-7 w-7 items-center justify-center border border-[#E9DFD2] text-[#641C32] hover:border-[#641C32] cursor-pointer"
                >
                  <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.4} />
                </button>

                <button
                  type="button"
                  aria-label="Zoom out"
                  onClick={() => requestZoom("out")}
                  className="flex h-7 w-7 items-center justify-center border border-[#E9DFD2] text-[#641C32] hover:border-[#641C32] cursor-pointer"
                >
                  <ZoomOut className="h-3.5 w-3.5" strokeWidth={1.4} />
                </button>

                <button
                  type="button"
                  aria-label="Reset studio view"
                  onClick={resetWardrobe}
                  className="flex h-7 w-7 items-center justify-center border border-[#E9DFD2] text-[#641C32] hover:border-[#641C32] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.4} />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Avatar Personalization, Accessories & Bag Sync */}
          <aside className="order-3 border-t border-[#E9DFD2] pt-8 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
            {/* Skin Tone */}
            <div className="border-b border-[#E9DFD2] pb-6">
              <h2 className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#3D1020]">
                4. Digital Model Skin Tone
              </h2>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {AVATAR_SKIN_TONES.map((tone) => {
                  const active = tone.id === selectedSkinToneId;
                  return (
                    <button
                      key={tone.id}
                      type="button"
                      title={tone.name}
                      aria-label={`Skin tone ${tone.name}`}
                      aria-pressed={active}
                      onClick={() => selectSkinTone(tone.id)}
                      className={`h-7 w-7 rounded-full border transition-transform cursor-pointer ${
                        active
                          ? "border-[#641C32] ring-1 ring-[#641C32] ring-offset-2 ring-offset-[#F8F4ED] scale-105"
                          : "border-[#242020]/20 hover:scale-105"
                      }`}
                      style={{ backgroundColor: tone.hex }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Size & Height */}
            <div className="border-b border-[#E9DFD2] py-6">
              <h2 className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#3D1020]">
                5. Size &amp; Stature
              </h2>
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {selectedCollection.availableSizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      aria-pressed={active}
                      onClick={() => selectSize(size)}
                      className={`border py-2 text-[10px] font-sans uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                        active
                          ? "border-[#641C32] bg-[#3D1020] text-[#F8F4ED]"
                          : "border-[#E9DFD2] bg-white/45 text-[#3D1020] hover:border-[#641C32]/60"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>

              <label className="mt-4 block">
                <span className="flex items-center justify-between text-[11px] text-[#242020]/75">
                  <span className="uppercase tracking-[0.14em]">Height</span>
                  <span className="tabular-nums text-[#641C32]">
                    {heightCm} cm
                  </span>
                </span>
                <input
                  type="range"
                  min={150}
                  max={185}
                  step={1}
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="mt-1.5 h-1 w-full cursor-pointer accent-[#641C32]"
                />
              </label>
            </div>

            {/* Compatible Accessories */}
            <div className="border-b border-[#E9DFD2] py-6">
              <h2 className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#3D1020]">
                6. Bridal Accessories
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-1.5">
                {selectedCollection.compatibleAccessories.map((key) => {
                  const spec = ACCESSORY_ASSET_CONFIG[key];
                  const active = accessories[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleAccessory(key)}
                      className={`flex items-center justify-between gap-2 border px-2.5 py-2 text-left text-[10px] uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                        active
                          ? "border-[#641C32] bg-[#641C32]/8 text-[#641C32]"
                          : "border-[#E9DFD2] bg-white/45 text-[#242020]/65 hover:border-[#641C32]/60"
                      }`}
                    >
                      <span className="truncate">{spec.label}</span>
                      {active && (
                        <Check
                          className="h-3 w-3 shrink-0"
                          strokeWidth={2}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Product & Bag Actions */}
            <div className="pt-6">
              <div className="flex items-baseline justify-between">
                <span className="text-[10px] uppercase tracking-[0.16em] text-[#A58A8D]">
                  Atelier Price ({selectedCollection.productId})
                </span>
                <span className="font-editorial text-2xl font-light text-[#3D1020]">
                  NPR {selectedCollection.priceNpr.toLocaleString("en-NP")}
                </span>
              </div>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={handleAddSelectedToBag}
                  className="flex w-full items-center justify-center gap-2 bg-[#3D1020] px-5 py-3.5 text-[11px] font-sans uppercase tracking-[0.2em] text-[#F8F4ED] transition-colors hover:bg-[#641C32] cursor-pointer"
                >
                  <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Add Selected Outfit to Bag</span>
                </button>

                <Link
                  href="/contact?from=wardrobe"
                  className="group flex w-full items-center justify-center gap-2 border border-[#641C32] px-5 py-3.5 text-[11px] font-sans uppercase tracking-[0.2em] text-[#641C32] transition-colors hover:bg-[#641C32] hover:text-[#F8F4ED]"
                >
                  <span>Book Private Consultation</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                    strokeWidth={1.35}
                  />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default VirtualWardrobeClient;
