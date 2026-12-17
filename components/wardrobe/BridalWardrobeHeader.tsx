import React from "react";
import { RevealText } from "@/components/animations/RevealText";

export function BridalWardrobeHeader() {
  return (
    <header className="pb-10 lg:pb-12 border-b border-[#E9DFD2]">
      <RevealText>
        <p className="text-[11px] font-sans uppercase tracking-[0.24em] text-[#B98287]">
          The Bridal Wardrobe
        </p>
        <div className="mt-2.5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <h2
            id="bridal-wardrobe-heading"
            className="font-editorial text-[clamp(2.1rem,3.4vw,3.15rem)] font-light leading-[1.1] tracking-[-0.01em] text-[#3D1020]"
          >
            Discover a silhouette that tells{" "}
            <em className="italic font-normal">your story.</em>
          </h2>
          <p className="max-w-md text-xs sm:text-sm font-light leading-relaxed text-[#242020]/70">
            Rotate the model through 360°, set your measurements, and watch the
            bridal silhouette and colour adapt to you before your private
            Kathmandu fitting.
          </p>
        </div>
        <div className="mt-6 h-px w-12 bg-[#C6A56B]" />
      </RevealText>
    </header>
  );
}
