"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, prefersReducedMotion, registerGSAP, ScrollTrigger } from "@/lib/gsap";
import { useAtelier } from "@/lib/context/AtelierContext";

export function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();
  const { activeDrawer } = useAtelier();

  useEffect(() => {
    if (prefersReducedMotion()) return;

    registerGSAP();

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause Lenis background scroll whenever a drawer or overlay is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;

    if (activeDrawer !== "none") {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [activeDrawer]);

  // Reset scroll position cleanly and refresh ScrollTrigger on route changes
  useEffect(() => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    }
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 80);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
