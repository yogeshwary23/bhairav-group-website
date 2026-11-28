"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { site } from "@/lib/content";
import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { onOpeningDone } from "@/lib/opening";
import { DESKTOP, matches, useMediaQuery } from "@/lib/media";
import { createHeroState, seg } from "./three/state";
import { ScenePoster } from "./ScenePoster";

const HouseScene = dynamic(() => import("./three/HouseScene"), { ssr: false });

/** Preset orbits (yaw offsets from the resting three-quarter view). */
const VIEWS = [
  { label: "3/4", yaw: 0 },
  { label: "front", yaw: -0.55 },
  { label: "left", yaw: -1.45 },
  { label: "right", yaw: 0.95 },
];
const YAW_LIMIT = 1.7;

/**
 * Section 1 — the finished villa at blue hour, in real-time 3D.
 * Scrolling pushes the camera round the house; dragging (or the view
 * buttons) orbits it. The construction story lives in Section 2.
 * Below lg (phones, small tablets) the 3D scene is never downloaded: the
 * rendered still of the same villa is shown, with the copy visible at once.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const stateRef = useRef(createHeroState(1));
  const desktop = useMediaQuery(DESKTOP);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const [view, setView] = useState(0);

  useGSAP(
    (_ctx, contextSafe) => {
      const state = stateRef.current;
      const q = gsap.utils.selector(root);
      const [copy] = q("[data-copy]");
      const [stage] = q("[data-stage-frame]");
      const [cue] = q("[data-cue]");
      const [bar] = q("[data-bar]");
      const [dim] = q("[data-dim]");

      const apply = (p: number) => {
        state.vTarget = Math.min(1, p / 0.8);
        // Hand-off to Section 2: copy lifts away, the frame settles back.
        const out = seg(p, 0.72, 1);
        copy.style.opacity = String(1 - seg(p, 0.6, 0.85));
        copy.style.transform = `translateY(${-40 * seg(p, 0.6, 0.85)}px)`;
        copy.style.visibility = seg(p, 0.6, 0.85) >= 1 ? "hidden" : "";
        bar.style.opacity = String(1 - seg(p, 0.7, 0.9));
        cue.style.opacity = String(1 - seg(p, 0.05, 0.2));
        stage.style.transform = `scale(${1 - out * 0.06})`;
        stage.style.borderRadius = `${out * 28}px`;
        // An overlay instead of filter: brightness() — a filter forces the WebGL
        // layer to be re-composited through an extra pass on every scroll frame.
        dim.style.opacity = String(out * 0.35);
        state.kick?.();
      };

      // Scroll-driven camera: desktop only (the section is one screen tall below lg).
      const mm = gsap.matchMedia();
      mm.add(`${DESKTOP} and (prefers-reduced-motion: no-preference)`, () => {
        ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => apply(self.progress),
        });
        return () => apply(0);
      });

      const [title] = q("[data-title]");
      const fades = q("[data-fade]");
      const enter = contextSafe!(() => {
        gsap.set(q("[data-stage]"), { autoAlpha: 1 });
        // Below lg the copy is already visible from the first paint; don't hide it to animate it in.
        if (prefersReducedMotion() || !matches(DESKTOP)) return;
        const split = SplitText.create(title, { type: "lines", mask: "lines" });
        gsap
          .timeline({ defaults: { ease: "expo.out" }, onComplete: () => split.revert() })
          .from(split.lines, { yPercent: 110, duration: 1.6, stagger: 0.1 })
          .from(fades, { autoAlpha: 0, y: 14, duration: 1.2, stagger: 0.07 }, "-=1.2");
      });
      const off = onOpeningDone(() => document.fonts.ready.then(enter));
      return () => {
        off();
        mm.revert();
      };
    },
    { scope: root },
  );

  // Pause rendering when the hero is off screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Drag to orbit (horizontal only, so vertical swipes still scroll), mouse parallax.
  const drag = useRef<{ x: number; yaw: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, yaw: stateRef.current.yawTarget };
    stateRef.current.lastInput = e.timeStamp;
    stateRef.current.kick?.();
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = stateRef.current;
    if (e.pointerType === "mouse") {
      s.px = (e.clientX / window.innerWidth) * 2 - 1;
      s.py = (e.clientY / window.innerHeight) * 2 - 1;
    }
    if (drag.current) {
      const dx = e.clientX - drag.current.x;
      s.yawTarget = Math.max(-YAW_LIMIT, Math.min(YAW_LIMIT, drag.current.yaw - dx * 0.005));
      s.lastInput = e.timeStamp;
      if (Math.abs(dx) > 4 && view !== -1) setView(-1);
    }
    s.kick?.();
  };
  const endDrag = () => {
    drag.current = null;
  };
  const look = (i: number, at: number) => {
    setView(i);
    stateRef.current.yawTarget = VIEWS[i].yaw;
    stateRef.current.lastInput = at;
    stateRef.current.kick?.();
  };

  return (
    <section
      ref={root}
      id="top"
      data-tone="dark"
      aria-label="Bhairav Group home"
      className="relative bg-charcoal text-paper lg:h-svh motion-safe:lg:h-[220vh]"
    >
      {/* Below lg the hero is stacked (picture, then text) instead of one full screen with the text
          pinned to the bottom — the portrait poster's lower half is empty road, which left a large
          dark gap between the house and the text. Desktop (lg+) is unchanged. */}
      <div className="relative overflow-hidden lg:sticky lg:top-0 lg:h-svh lg:min-h-140">
        <div data-stage-frame className="relative aspect-[645/580] origin-center overflow-hidden bg-[#141b2b] lg:absolute lg:inset-0 lg:aspect-auto lg:will-change-transform">
          <ScenePoster name="hero" loading={desktop && !ready} hidden={ready} eager imgClassName="object-top lg:object-center" />
          {/* 3D stage (desktop only). Its own <ViewTransition default="none"> so the lazy
              chunk arriving (a Suspense reveal) doesn't run the page cross-fade during the intro. */}
          {desktop && (
            <ViewTransition default="none">
            <div
              className={`absolute inset-0 cursor-grab touch-pan-y transition-opacity duration-[1600ms] ease-out active:cursor-grabbing ${
                ready ? "opacity-100" : "opacity-0"
              }`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onPointerLeave={endDrag}
            >
              <HouseScene mode="hero" state={stateRef} active={active} onReady={() => setReady(true)} />
            </div>
            </ViewTransition>
          )}

          {/* Legibility veils */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(17,17,19)_0%,rgba(17,17,19,0.55)_7%,transparent_16%)] lg:bg-[linear-gradient(to_right,rgba(17,17,19,0.88)_0%,rgba(17,17,19,0.5)_30%,transparent_52%),linear-gradient(to_top,rgba(17,17,19,0.75)_0%,transparent_28%)]" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-linear-to-b from-[rgba(17,17,19,0.55)] to-transparent" />
          <div data-dim aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black opacity-0" />
        </div>

        {/* Copy */}
        <div data-stage className="pointer-events-none relative flex flex-col px-4 pb-14 pt-1 sm:px-6 sm:pb-16 lg:invisible lg:absolute lg:inset-0 lg:justify-center lg:px-10 lg:pb-0 lg:pt-0">
          <div data-copy className="max-w-xl lg:max-w-[44vw]">
            <p data-fade className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/80">
              {site.name} <span className="text-magenta">·</span> {site.region}
            </p>
            <h1 data-title className="mt-5 text-[clamp(2.7rem,6.6vw,7.4rem)] font-light leading-[0.92] tracking-[-0.045em] text-white">
              Luxury homes, <br />
              built from the <br className="hidden sm:block" />
              ground up
            </h1>
            <p data-fade className="mt-6 flex items-center gap-4 text-[clamp(1.25rem,2.1vw,2rem)] font-light leading-tight tracking-[-0.02em] text-white">
              <span aria-hidden="true" className="h-px w-10 shrink-0 bg-magenta sm:w-14" />
              <span className="first-letter:uppercase">{site.tagline}</span>
            </p>
            <p data-fade className="mt-5 hidden max-w-sm text-[15px] leading-relaxed text-paper/80 min-[420px]:block">
              Luxury architecture and premium civil construction across Maharashtra — planned with you and built with care, from the first survey to the final handover.
            </p>
            <div data-fade className="pointer-events-auto mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/projects"
                className="inline-flex h-12 items-center whitespace-nowrap rounded-full px-5 text-[14px] tracking-wide text-paper ring-1 ring-white/25 backdrop-blur-sm transition-colors duration-300 hover:bg-white/10"
              >
                View projects
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar: view controls for the 3D house (desktop only) */}
        <div data-bar className="absolute inset-x-0 bottom-0 hidden px-4 pb-6 sm:px-6 lg:block lg:px-10 lg:pb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-paper/80">
            <div className="flex min-w-0 items-center gap-4">
              <div role="group" aria-label="View the house from" className="flex shrink-0 rounded-full border border-white/20 bg-black/30 p-1 backdrop-blur-sm">
                {VIEWS.map((v, i) => (
                  <button
                    key={v.label}
                    type="button"
                    onClick={(e) => look(i, e.timeStamp)}
                    aria-pressed={view === i}
                    className={`h-8 rounded-full px-3 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors duration-300 sm:px-3.5 ${
                      view === i ? "bg-paper text-ink" : "text-paper/85 hover:text-white"
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
              <span className="hidden truncate md:inline">drag to orbit</span>
            </div>
            <div className="ml-auto flex items-center gap-5">
              <span data-cue className="hidden items-center gap-3 lg:flex">
                scroll
                <span className="relative block h-8 w-px overflow-hidden bg-white/20">
                  <span className="scroll-cue absolute inset-x-0 top-0 h-1/2 bg-magenta" />
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
