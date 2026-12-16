"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type { Look } from "./ModelShowroomCanvas";

const ModelShowroomCanvas = dynamic(() => import("./ModelShowroomCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[560px] sm:min-h-[640px] items-center justify-center">
      <p className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#7A726D]">Loading 3D view…</p>
    </div>
  ),
});

const LOOKS: Look[] = [
  {
    id: "maroon-bridal-lehenga",
    name: "Maroon Bridal Lehenga",
    note: "Heritage Bridal",
    price: "NPR 185,000",
    color: "#6b1f2b",
    silhouette: "lehenga",
    image: "/assets/products/maroon-lehenga-bridal-portrait.png",
  },
  {
    id: "ivory-whisper-gown",
    name: "Ivory Whisper Gown",
    note: "Whisper of Petals",
    price: "NPR 145,000",
    color: "#e8dcc8",
    silhouette: "gown",
    image: "/assets/images/looks/look-01.jpg",
  },
  {
    id: "golden-sangeet-saree",
    name: "Golden Sangeet Saree",
    note: "Sangeet",
    price: "NPR 98,000",
    color: "#c7a45a",
    silhouette: "saree",
    image: "/assets/images/looks/look-02.jpg",
  },
];

export function ModelShowroomSection() {
  const [activeId, setActiveId] = useState(LOOKS[0].id);
  const [webgl, setWebgl] = useState(true);
  const active = useMemo(() => LOOKS.find((l) => l.id === activeId) ?? LOOKS[0], [activeId]);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setWebgl(!!(c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch {
      setWebgl(false);
    }
  }, []);

  return (
    <section className="border-b border-[#E9DFD2] bg-[#F8F4ED] text-[#242020] py-20 sm:py-24 lg:py-28" aria-label="3D model showroom">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-4 text-[11px] font-sans uppercase tracking-[0.24em] text-[#641C32]">Virtual Showroom</p>
            <h2 className="font-editorial text-[clamp(2rem,4.5vw,3.8rem)] font-light leading-[1.05] tracking-[-0.02em] text-[#242020]">
              See the silhouette in <em className="italic text-[#641C32]">motion.</em>
            </h2>
            <p className="mt-5 max-w-xl text-[15px] leading-7 text-[#5C5552]">
              Rotate the model, explore the look from every angle, and switch outfits with one click.
            </p>
          </div>
          <p className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#7A726D]">Drag to rotate · Scroll to zoom</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
          <div className="relative overflow-hidden border border-[#E9DFD2] bg-[radial-gradient(ellipse_70%_60%_at_50%_40%,#FCF9F4_0%,#F3EDE4_55%,#E8DDD0_100%)] min-h-[560px] sm:min-h-[640px]">
            {webgl ? (
              <ModelShowroomCanvas look={active} />
            ) : (
              <div className="flex h-full min-h-[560px] items-center justify-center p-8">
                <img src={active.image} alt={active.name} className="max-h-[520px] w-auto object-contain" />
              </div>
            )}
            <div className="pointer-events-none absolute left-5 top-5 text-[10px] font-sans uppercase tracking-[0.2em] text-[#7A726D]">360° Interactive</div>
          </div>

          <div className="flex flex-col">
            <p className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#7A726D]">{active.note}</p>
            <h3 className="mt-3 font-editorial text-[2rem] leading-[1.1] text-[#242020]">{active.name}</h3>
            <p className="mt-3 text-[14px] text-[#5C5552]">{active.price}</p>
            <div className="mt-6 h-px bg-[#E9DFD2]" />

            <p className="mt-6 text-[10px] font-sans uppercase tracking-[0.18em] text-[#7A726D]">Select an outfit</p>
            <div className="mt-4 space-y-3">
              {LOOKS.map((look) => {
                const selected = look.id === active.id;
                return (
                  <button
                    key={look.id}
                    type="button"
                    onClick={() => setActiveId(look.id)}
                    className={`flex w-full items-center gap-4 border p-3 text-left transition-colors ${selected ? "border-[#641C32] bg-[#FBF7F3]" : "border-[#E9DFD2] bg-transparent hover:border-[#C9BDAA]"}`}
                  >
                    <div className="h-16 w-14 flex-shrink-0 overflow-hidden bg-[#EDE6DB]">
                      <img src={look.image} alt="" className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-[#242020]">{look.name}</p>
                      <p className="mt-1 text-[11px] uppercase tracking-[0.1em] text-[#7A726D]">{look.note}</p>
                    </div>
                    <span className="h-4 w-4 rounded-full border border-[#D8CCBC]" style={{ backgroundColor: look.color }} />
                  </button>
                );
              })}
            </div>

            <p className="mt-8 text-[12px] leading-7 text-[#6B6561]">
              For made-to-order sizing and bridal consultations, visit our atelier or book an appointment.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
