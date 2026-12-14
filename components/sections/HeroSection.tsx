"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAtelier } from "@/lib/context/AtelierContext";
import { gsap, prefersReducedMotion, registerGSAP, useGSAP } from "@/lib/gsap";

export function HeroSection() {
  const { preloaderDone } = useAtelier();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  // Ensure smooth autoplay across browsers that defer video playback
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.play().catch(() => {
      // Poster fallback remains visible if autoplay is blocked
    });
  }, []);

  useGSAP(
    () => {
      if (!preloaderDone) return;

      if (prefersReducedMotion()) {
        gsap.set([line1Ref.current, line2Ref.current, ctaRef.current, scrollHintRef.current], {
          opacity: 1,
          y: 0,
          yPercent: 0,
        });
        return;
      }

      registerGSAP();

      const tl = gsap.timeline({ delay: 0.05 });

      tl.fromTo(
        [line1Ref.current, line2Ref.current],
        { yPercent: 108, opacity: 0.01 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.78,
          stagger: 0.12,
          ease: "power3.out",
        }
      )
        .fromTo(
          ctaRef.current,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.62,
            ease: "power3.out",
            clearProps: "transform",
          },
          "-=0.35"
        )
        .fromTo(
          scrollHintRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.5, ease: "power2.out" },
          "-=0.3"
        );
    },
    { scope: sectionRef, dependencies: [preloaderDone] }
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Marshall Marsala Bridal Campaign"
      className="relative h-[100svh] min-h-[580px] sm:min-h-[640px] w-full overflow-hidden bg-[#3D1020]"
    >
      {/* Official Hero Campaign Background Video */}
      <video
        ref={videoRef}
        src="/assets/video/hero.mp4"
        poster="/assets/video/hero-poster.jpg"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        className="absolute inset-0 h-full w-full object-cover object-[56%_20%] sm:object-[53%_20%] lg:object-center"
      />

      {/* Precision Scrims for Header & Headline Legibility without darkening the footage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#3D1020]/55 via-[#3D1020]/15 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-[#240B14]/88 via-[#3D1020]/44 to-transparent"
      />

      {/* Hero Editorial Composition (No Eyebrow Text) */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-end px-6 pb-12 sm:pb-16 lg:pb-20 text-center">
        <h1 className="max-w-4xl font-editorial text-[clamp(2.4rem,5.2vw,4.7rem)] font-light leading-[1.06] tracking-[-0.012em] text-[#F8F4ED] drop-shadow-[0_2px_18px_rgba(36,11,20,0.35)]">
          <span className="block overflow-hidden pb-1">
            <span ref={line1Ref} className="block will-change-transform">
              Elegance, Woven
            </span>
          </span>
          <span className="block overflow-hidden pb-1">
            <span ref={line2Ref} className="block will-change-transform">
              Into <em className="italic font-normal">Every Detail.</em>
            </span>
          </span>
        </h1>

        <div ref={ctaRef} className="mt-8 sm:mt-9">
          <Link
            href="/catalog"
            className="group inline-flex items-center gap-3.5 border border-[#F8F4ED]/80 bg-[#3D1020]/25 px-8 py-4 text-[11px] font-sans font-normal uppercase tracking-[0.24em] text-[#F8F4ED] transition-colors duration-300 hover:border-[#F8F4ED] hover:bg-[#F8F4ED] hover:text-[#3D1020]"
          >
            <span>Explore The Collection</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.35}
            />
          </Link>
        </div>
      </div>

      {/* Subtle Scroll Indicator (Desktop) */}
      <div
        ref={scrollHintRef}
        aria-hidden="true"
        className="pointer-events-none absolute right-10 bottom-10 z-10 hidden lg:flex flex-col items-center gap-3"
      >
        <span className="text-[10px] font-sans uppercase tracking-[0.26em] text-[#E4D2A8]/80 [writing-mode:vertical-rl]">
          Scroll
        </span>
        <span className="h-10 w-px bg-[#E4D2A8]/50" />
      </div>
    </section>
  );
}
