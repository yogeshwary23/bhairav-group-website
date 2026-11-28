"use client";

import { useEffect, useRef, useState } from "react";
import { LogoPlate } from "@/components/brand/Logo";
import { isOpeningDone, markOpeningDone } from "@/lib/opening";
import { lockScroll, unlockScroll } from "@/lib/scroll";

/** Keep in step with `.opening` / `.opening-logo` in globals.css. */
const REVEAL_AT = 3000; // logo on screen ≈ 3 s, then the fade-out starts
const END_AT = 3600; // fade-out finished

/**
 * Section 0 — the opening: the official logo, centred on white, fades in with
 * a very slight scale, holds for about three seconds, then fades away to the site.
 *
 * The animation is pure CSS (opacity/transform only), so it starts at the first
 * paint — before any JavaScript — and stays smooth on the compositor while the
 * page keeps loading underneath. This component only locks scrolling for the
 * intro and removes the overlay when it ends. Plays once per fresh page load.
 */
export function Opening() {
  const root = useRef<HTMLDivElement>(null);
  // After a client-side navigation back home the intro has already played.
  const [gone, setGone] = useState(isOpeningDone);

  useEffect(() => {
    if (gone) return;
    lockScroll("opening");
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    // How far the CSS intro has already run (it began at first paint, before hydration).
    const out = root.current?.getAnimations?.().find((a) => (a as CSSAnimation).animationName === "intro-out");
    const t = out?.currentTime;
    const elapsed = typeof t === "number" ? t : performance.now();

    const reveal = window.setTimeout(() => {
      unlockScroll("opening");
      markOpeningDone();
    }, Math.max(0, REVEAL_AT - elapsed));
    const end = window.setTimeout(() => setGone(true), Math.max(0, END_AT - elapsed) + 50);

    return () => {
      window.clearTimeout(reveal);
      window.clearTimeout(end);
      unlockScroll("opening");
    };
  }, [gone]);

  if (gone) return null;

  return (
    <div
      ref={root}
      data-opening
      aria-hidden="true"
      className="opening fixed inset-0 z-100 grid place-items-center bg-white px-6"
    >
      <div className="opening-logo w-[clamp(200px,34vw,290px)]">
        <LogoPlate preload className="rounded-none" />
      </div>
    </div>
  );
}
