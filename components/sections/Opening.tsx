"use client";

import { useEffect, useRef, useState } from "react";
import { LogoPlate } from "@/components/brand/Logo";
import { isOpeningDone, markOpeningDone } from "@/lib/opening";
import { lockScroll, unlockScroll } from "@/lib/scroll";

/** Keep in step with the `.opening*` / `.count-*` rules in globals.css. */
const COUNT = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
const STEP = 1000; // ms per number
const REVEAL_AT = 12600; // countdown 0–10 s, logo 10–12.6 s, then the fade-out starts
const END_AT = 13200; // fade-out finished

/**
 * Section 0 — the inauguration intro: a cinematic countdown 10 → 1 on the dark
 * field, then the official logo is revealed on white (fade-in, subtle scale),
 * then the intro fades away to the homepage.
 *
 * The animation is pure CSS (opacity/transform only), so it starts at the first
 * paint — before any JavaScript — and stays smooth on the compositor while the
 * homepage keeps loading underneath. This component only locks scrolling for the
 * intro and removes the overlay when it ends. Plays once per fresh load of the
 * homepage; never again during client-side navigation.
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
      className="opening fixed inset-0 z-100 grid place-items-center overflow-hidden bg-charcoal px-6"
    >
      {/* Countdown: ten stacked numbers, each on screen for its own second. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(closest-side,rgba(202,14,223,0.16),transparent)]" />
      <div className="relative col-start-1 row-start-1 grid place-items-center">
        {COUNT.map((n, i) => (
          <div key={n} className="col-start-1 row-start-1 grid place-items-center" style={{ ["--d" as string]: `${i * STEP}ms` }}>
            <span className="count-ring col-start-1 row-start-1 size-[clamp(11rem,52vw,22rem)] rounded-full border border-magenta/70" />
            <span className="count-num col-start-1 row-start-1 text-[clamp(7rem,34vw,15rem)] font-light leading-none tracking-[-0.06em] text-white tabular-nums">
              {n}
            </span>
          </div>
        ))}
      </div>

      {/* Logo reveal on white, after "1". */}
      <div className="opening-white pointer-events-none absolute inset-0 bg-white" />
      <div className="opening-logo relative col-start-1 row-start-1 w-[clamp(200px,34vw,290px)]">
        <LogoPlate preload className="rounded-none" />
      </div>
    </div>
  );
}
