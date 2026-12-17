"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check, ChevronLeft, ChevronRight } from "lucide-react";
import type { WardrobeCollection } from "@/lib/data/wardrobe";

interface BridalCollectionSelectorProps {
  collections: WardrobeCollection[];
  selectedCollectionId: string;
  onSelectCollection: (id: string) => void;
}

export function BridalCollectionSelector({
  collections,
  selectedCollectionId,
  onSelectCollection,
}: BridalCollectionSelectorProps) {
  const initialIndex = Math.max(
    0,
    collections.findIndex((c) => c.id === selectedCollectionId)
  );
  const [slideIndex, setSlideIndex] = useState(initialIndex);
  const [dragOffset, setDragOffset] = useState(0);
  const pointerStart = useRef<{ x: number; y: number; locked: boolean } | null>(
    null
  );

  // Keep slide in sync when external reset changes selectedCollectionId
  React.useEffect(() => {
    const idx = collections.findIndex((c) => c.id === selectedCollectionId);
    if (idx !== -1) {
      setSlideIndex(idx);
    }
  }, [selectedCollectionId, collections]);

  const goToSlide = (nextIdx: number) => {
    const wrapped = (nextIdx + collections.length) % collections.length;
    setSlideIndex(wrapped);
    onSelectCollection(collections[wrapped].id);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only primary mouse button or touch
    if (e.pointerType === "mouse" && e.button !== 0) return;
    pointerStart.current = { x: e.clientX, y: e.clientY, locked: false };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (!start.locked) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        start.locked = true;
      } else if (Math.abs(dy) > 10) {
        pointerStart.current = null;
        return;
      }
    }

    if (start.locked) {
      setDragOffset(dx);
    }
  };

  const handlePointerEnd = () => {
    const start = pointerStart.current;
    if (start?.locked) {
      if (dragOffset < -42) {
        goToSlide(slideIndex + 1);
      } else if (dragOffset > 42) {
        goToSlide(slideIndex - 1);
      }
    }
    pointerStart.current = null;
    setDragOffset(0);
  };

  const current = collections[slideIndex] ?? collections[0];

  return (
    <div className="flex flex-col justify-between h-full">
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <h3 className="text-[11px] font-sans uppercase tracking-[0.22em] text-[#3D1020]">
              The Bridal Wardrobe
            </h3>
            <p className="mt-1.5 text-xs font-light text-[#242020]/70">
              Explore our curated bridal silhouettes.
            </p>
          </div>
          <span className="text-[11px] font-sans tracking-[0.16em] text-[#A58A8D] tabular-nums shrink-0">
            {current.code} / 0{collections.length}
          </span>
        </div>

        {/* Interactive Horizontal Slider */}
        <div className="mt-6">
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Bridal Wardrobe Collections"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            className="relative overflow-hidden border border-[#E9DFD2] bg-[#F4EEE4] select-none touch-pan-y cursor-grab active:cursor-grabbing"
          >
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{
                transform: `translate3d(calc(-${slideIndex * 100}% + ${dragOffset}px), 0, 0)`,
                transitionDuration: dragOffset !== 0 ? "0ms" : "500ms",
              }}
            >
              {collections.map((item, idx) => {
                const isSelected = item.id === selectedCollectionId;
                return (
                  <div
                    key={item.id}
                    className="w-full shrink-0"
                  >
                    {/* Visual Area: Real Image when supplied, or Couture Textile Swatch Preview */}
                    <div className="relative aspect-[4/5] w-full overflow-hidden">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={`${item.name} — ${item.subtitle}`}
                          fill
                          loading={idx === 0 ? "eager" : undefined}
                          sizes="(max-width: 1024px) 100vw, 24vw"
                          className="object-cover object-top"
                        />
                      ) : (
                        <div
                          className="relative flex h-full w-full flex-col justify-between p-6"
                          style={{
                            backgroundColor: item.accentHex,
                            backgroundImage:
                              "repeating-linear-gradient(135deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 1px, transparent 1px, transparent 9px)",
                          }}
                        >
                          {/* Subtle Top Archival Row */}
                          <div className="flex items-center justify-between">
                            <span
                              className="text-[10px] uppercase tracking-[0.22em]"
                              style={{
                                color:
                                  item.accentHex === "#E9DFD2" ||
                                  item.accentHex === "#E4D2A8"
                                    ? "#3D1020"
                                    : "#E4D2A8",
                              }}
                            >
                              Silhouette {item.code}
                            </span>

                            {isSelected && (
                              <span
                                aria-label="Selected collection"
                                className="inline-flex h-6 w-6 items-center justify-center border border-[#C6A56B] bg-[#3D1020] text-[#E4D2A8]"
                              >
                                <Check className="h-3.5 w-3.5" strokeWidth={1.6} />
                              </span>
                            )}
                          </div>

                          {/* Center Delicate Textile Swatch Monogram */}
                          <div className="my-auto flex flex-col items-center text-center px-2">
                            <div
                              className="h-px w-10 mb-4"
                              style={{ backgroundColor: item.secondaryHex }}
                            />
                            <p
                              className="font-editorial text-2xl sm:text-3xl font-light tracking-[-0.01em]"
                              style={{
                                color:
                                  item.accentHex === "#E9DFD2" ||
                                  item.accentHex === "#E4D2A8"
                                    ? "#3D1020"
                                    : "#F8F4ED",
                              }}
                            >
                              {item.name}
                            </p>
                            <p
                              className="mt-1.5 text-[11px] uppercase tracking-[0.18em] opacity-80"
                              style={{
                                color:
                                  item.accentHex === "#E9DFD2" ||
                                  item.accentHex === "#E4D2A8"
                                    ? "#641C32"
                                    : "#E9DFD2",
                              }}
                            >
                              {item.colour}
                            </p>
                            <div
                              className="h-px w-10 mt-4"
                              style={{ backgroundColor: item.secondaryHex }}
                            />
                          </div>

                          {/* Bottom Honest Preview Notice */}
                          <div className="flex items-center justify-between border-t border-current/15 pt-3">
                            <span
                              className="text-[10px] uppercase tracking-[0.18em] opacity-75"
                              style={{
                                color:
                                  item.accentHex === "#E9DFD2" ||
                                  item.accentHex === "#E4D2A8"
                                    ? "#242020"
                                    : "#E9DFD2",
                              }}
                            >
                              Textile Palette Preview
                            </span>
                            <span
                              aria-hidden="true"
                              className="h-2.5 w-2.5 rounded-full border border-white/40"
                              style={{ backgroundColor: item.secondaryHex }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Slider Controls + Active Collection Details */}
          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => goToSlide(slideIndex - 1)}
                aria-label="Previous bridal collection"
                className="flex h-8 w-8 items-center justify-center border border-[#E9DFD2] bg-transparent text-[#3D1020] hover:border-[#641C32] hover:bg-[#641C32] hover:text-[#F8F4ED] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.35} />
              </button>
              <button
                type="button"
                onClick={() => goToSlide(slideIndex + 1)}
                aria-label="Next bridal collection"
                className="flex h-8 w-8 items-center justify-center border border-[#E9DFD2] bg-transparent text-[#3D1020] hover:border-[#641C32] hover:bg-[#641C32] hover:text-[#F8F4ED] transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.35} />
              </button>
            </div>

            {/* Subtle Indicator Bars */}
            <div
              className="flex items-center gap-1.5"
              role="tablist"
              aria-label="Select collection slide"
            >
              {collections.map((col, idx) => {
                const active = idx === slideIndex;
                return (
                  <button
                    key={col.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Select ${col.name}`}
                    onClick={() => goToSlide(idx)}
                    className={`h-1 transition-all duration-300 cursor-pointer ${
                      active
                        ? "w-5 bg-[#641C32]"
                        : "w-2 bg-[#E9DFD2] hover:bg-[#B98287]"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Selected Collection Editorial Readout */}
          <div className="mt-5 border-t border-[#E9DFD2] pt-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-editorial text-2xl font-light text-[#3D1020]">
                {current.name}
              </h4>
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-full border border-[#242020]/15 shrink-0"
                style={{ backgroundColor: current.accentHex }}
              />
            </div>
            <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-[#B98287]">
              {current.subtitle}
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-[#242020]/75 font-light">
              {current.description}
            </p>
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E9DFD2] pt-3">
              <span className="text-[10px] uppercase tracking-[0.16em] text-[#A58A8D]">
                {current.fabric} · {current.colour}
              </span>
              <span className="font-editorial text-lg font-light text-[#641C32]">
                NPR {current.priceNpr.toLocaleString("en-NP")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Action */}
      <div className="mt-7 pt-4 border-t border-[#E9DFD2]">
        <Link
          href="/catalog"
          className="group inline-flex items-center gap-2 text-[11px] font-sans uppercase tracking-[0.22em] text-[#641C32] hover:text-[#3D1020] transition-colors"
        >
          <span>View All Collections</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={1.35}
          />
        </Link>
      </div>
    </div>
  );
}
