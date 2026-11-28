"use client";

import Lenis from "lenis";
import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { getLenis } from "@/lib/scroll";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { registerLenis } from "@/lib/scroll";

/**
 * Lenis smooth scrolling, driven by the GSAP ticker so ScrollTrigger stays in sync.
 * Mouse/trackpad only: Lenis leaves touch scrolling native anyway, so on touch
 * devices it would just add a per-frame loop. They keep plain native scrolling.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.1,
      anchors: { offset: 0 },
      smoothWheel: !prefersReducedMotion(),
    });
    registerLenis(lenis);

    const off = lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      off();
      gsap.ticker.remove(tick);
      registerLenis(null);
      lenis.destroy();
    };
  }, []);

  // New route: start at the top (or at its #hash) and re-measure triggers.
  const pathname = usePathname();
  useEffect(() => {
    const lenis = getLenis();
    const hash = window.location.hash;
    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (lenis) {
      if (target) lenis.scrollTo(target, { immediate: true, force: true });
      else lenis.scrollTo(0, { immediate: true, force: true });
    } else if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return children;
}
