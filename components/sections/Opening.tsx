"use client";

import { useRef, useState } from "react";
import { LogoPlate } from "@/components/brand/Logo";
import { site } from "@/lib/content";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { isOpeningDone, markOpeningDone } from "@/lib/opening";
import { lockScroll, unlockScroll } from "@/lib/scroll";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Section 0 — the opening.
 * Pure white field with the official logo (its native ground), a short
 * counter while the fonts settle, then a charcoal curtain rises and dissolves
 * into the dark hero. Kept brief (about 1.6 s) so it never feels like a loader.
 */
export function Opening() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useGSAP(
    (_ctx, contextSafe) => {
      if (isOpeningDone()) {
        setGone(true);
        return;
      }

      lockScroll("opening");
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      window.scrollTo(0, 0);

      const reduce = prefersReducedMotion();
      const q = gsap.utils.selector(root);
      const [logo] = q("[data-logo]");
      const [count] = q("[data-count]");
      const [bar] = q("[data-bar]");
      const meta = q("[data-meta]");
      const [curtain] = q("[data-curtain]");

      const progress = { v: 0 };
      const render = () => {
        count.textContent = String(Math.round(progress.v)).padStart(3, "0");
        gsap.set(bar, { scaleX: progress.v / 100 });
      };

      // Intro: logo rises through a mask as one unit (never altered or split).
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .fromTo(
          logo,
          { clipPath: "inset(100% 0% 0% 0%)", y: 28 },
          { clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: reduce ? 0.3 : 0.9 },
        )
        .fromTo(meta, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06 }, "-=0.7");

      // Count towards 88 while the fonts settle; the last 12% runs on exit.
      gsap.to(progress, { v: 88, duration: reduce ? 0.3 : 0.7, ease: "power2.out", onUpdate: render });

      const ready = Promise.race([
        Promise.all([document.fonts.ready, wait(reduce ? 300 : 750)]),
        wait(1500), // never hold visitors on a slow font
      ]);

      const exit = contextSafe!(() => {
        gsap
          .timeline({
            defaults: { ease: "expo.inOut" },
            onComplete: () => setGone(true),
          })
          .to(progress, { v: 100, duration: 0.3, ease: "power2.inOut", onUpdate: render })
          .to(logo, { y: -24, autoAlpha: 0, duration: 0.4, ease: "power3.in" }, "+=0.05")
          .to(meta, { autoAlpha: 0, duration: 0.3, ease: "power2.in" }, "<")
          .fromTo(curtain, { yPercent: 100 }, { yPercent: 0, duration: reduce ? 0.4 : 0.65 }, "-=0.2")
          .add(() => {
            unlockScroll("opening");
            markOpeningDone();
          })
          .to(root.current, { autoAlpha: 0, duration: 0.5, ease: "power2.out" });
      });

      let cancelled = false;
      ready.then(() => !cancelled && exit());

      return () => {
        cancelled = true;
        unlockScroll("opening");
      };
    },
    { scope: root },
  );

  if (gone) return null;

  return (
    <div
      ref={root}
      data-opening
      aria-hidden="true"
      className="opening fixed inset-0 z-100 overflow-hidden bg-white text-ink"
    >
      <div className="absolute inset-0 grid place-items-center px-6">
        <div data-logo className="w-[clamp(200px,34vw,290px)]">
          <LogoPlate preload className="rounded-none" />
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 px-4 pb-6 sm:px-6 lg:px-10 lg:pb-8">
        <div className="flex items-end justify-between gap-6 font-mono text-[11px] uppercase tracking-[0.18em] text-grey">
          <span data-meta className="tabular-nums">
            <span data-count className="text-ink">000</span>
            <span className="ml-1">%</span>
          </span>
          <span data-meta className="hidden sm:inline">{site.descriptor}</span>
          <span data-meta>preparing site</span>
        </div>
        <div data-meta className="mt-4 h-px w-full bg-ink/10">
          <div data-bar className="h-full origin-left scale-x-0 bg-magenta" />
        </div>
      </div>

      <div data-curtain className="absolute inset-0 translate-y-full bg-charcoal" />
    </div>
  );
}
