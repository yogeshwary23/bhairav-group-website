"use client";

import Lenis from "lenis";
import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { getLenis } from "@/lib/scroll";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { registerLenis } from "@/lib/scroll";

const SCROLL_KEYS = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End"]);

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

    // Keyboard scrolling stays native. But while Lenis is still gliding a wheel scroll
    // it ignores native scrolls and its next frame overwrites them, so a key pressed
    // mid-glide was lost. Cancel the glide (as Lenis itself does for a middle-click);
    // the browser then performs the key's normal scroll from where the page is.
    // Passive: nothing is prevented.
    const onKey = (e: KeyboardEvent) => {
      if (!SCROLL_KEYS.has(e.key) || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest?.("input, textarea, select, [contenteditable]:not([contenteditable='false'])")) return;
      if (lenis.isScrolling === "smooth") lenis.scrollTo(lenis.actualScroll, { immediate: true, force: true });
    };
    window.addEventListener("keydown", onKey, { passive: true });

    return () => {
      window.removeEventListener("keydown", onKey);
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
