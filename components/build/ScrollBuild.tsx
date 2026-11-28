"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, ViewTransition, type ReactNode } from "react";
import { buildStages } from "@/lib/content";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { DESKTOP, matches } from "@/lib/media";
import { onOpeningDone } from "@/lib/opening";
import { createHeroState } from "@/components/hero/three/state";
import { ScenePoster } from "@/components/hero/ScenePoster";

// One reusable 3D scene, in its own chunk — requested only when the section nears the viewport.
const HouseScene = dynamic(() => import("@/components/hero/three/HouseScene"), { ssr: false });

const N = buildStages.length;
/** Share of each stage's scroll spent building; the rest holds the finished stage. */
const BUILD_SHARE = 0.64;

/** Scroll progress (0–1) → which stage is on screen and the model's build progress. */
function mapProgress(progress: number, reduced: boolean) {
  const x = Math.min(progress, 0.99999) * N;
  const i = Math.floor(x);
  const from = i === 0 ? 0 : buildStages[i - 1].at;
  const to = buildStages[i].at;
  // Reduced motion: step between finished stages, no in-between construction.
  if (reduced) return { stage: i, build: to };
  const t = Math.min(1, (x - i) / BUILD_SHARE);
  return { stage: i, build: from + (to - from) * t };
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Scroll-controlled construction: the section pins for several screens while
 * the visitor's own scrolling builds ONE house through five stages — survey,
 * foundation, frame, walls, finishes. Scroll back and it un-builds. Elements
 * already built stay; each stage's components are highlighted while current.
 * The pin releases after the finished house. Same on phones and desktop; the
 * pin is CSS `position: sticky`, so touch scrolling stays fully native.
 */
export function ScrollBuild({
  id,
  headingId,
  title,
}: {
  id?: string;
  headingId: string;
  title: ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const hintMobile = useRef<HTMLParagraphElement>(null);
  const stateRef = useRef(createHeroState(0));

  const [stage, setStage] = useState(0);
  const stageRef = useRef(0);
  const [view, setView] = useState<"idle" | "3d" | "fallback">("idle");
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const readyRef = useRef(false);
  /** Phones: the automatic construction tour is running. */
  const [touring, setTouring] = useState(false);

  // Scroll → build. ScrollTrigger reads the (smoothed on desktop, native on touch)
  // scroll; the scene then damps toward the target, so motion stays smooth both ways.
  useGSAP(
    () => {
      const reduced = prefersReducedMotion();
      const st = ScrollTrigger.create({
        trigger: track.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const { stage: i, build } = mapProgress(self.progress, reduced);
          const s = stateRef.current;
          s.target = build;
          if (reduced) s.p = build;
          s.kick?.();
          // Re-render only when the caption actually changes — not on every scroll frame.
          if (i !== stageRef.current) {
            stageRef.current = i;
            setStage(i);
          }
          if (fill.current) fill.current.style.scale = `${self.progress} 1`;
          const fade = String(Math.max(0, 1 - self.progress * 25));
          if (hint.current) hint.current.style.opacity = fade;
          if (hintMobile.current) hintMobile.current.style.opacity = fade;
        },
      });
      return () => st.kill();
    },
    { scope: track },
  );

  /*
   * Phones only — automatic construction tour. When the visitor scrolls DOWN into
   * the section (and their own scroll has settled), the page itself is eased
   * through the pinned track one stage at a time: move, hold while the stage
   * finishes building, next. The existing ScrollTrigger above keeps driving the
   * 3D build, captions and progress from the scroll position, so nothing else
   * changes. After stage 05 it carries on to the next section and stops.
   * Any touch, wheel or key press hands control straight back; it runs at most
   * once per page load and never on desktop or with reduced motion.
   */
  useEffect(() => {
    const el = track.current;
    if (!el || matches(DESKTOP) || prefersReducedMotion()) return;

    let phase: "idle" | "armed" | "running" | "done" = "idle";
    let touching = false;
    let settle = 0;
    let tl: gsap.core.Timeline | null = null;
    let align: gsap.core.Tween | null = null;
    let waitCall: gsap.core.Tween | null = null;
    const pos = { y: 0 };

    const MOVE = 1.8; // s: glide to the next stage
    const HOLD = 1.1; // s: hold while that stage finishes building
    const HOLD_AT = 0.8; // within a stage's scroll share: build done, caption settled

    const end = () => {
      tl?.kill();
      tl = null;
      align?.kill();
      align = null;
      waitCall?.kill();
      waitCall = null;
      phase = "done";
      setTouring(false);
      detach();
    };

    const run = () => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      const span = el.offsetHeight - window.innerHeight;
      const at = (p: number) => top + span * p;
      const now = Math.min(1, Math.max(0, (window.scrollY - top) / span));
      pos.y = window.scrollY;
      tl = gsap.timeline({ onComplete: end });
      const glide = (y: number, duration: number) =>
        tl!.to(pos, { y, duration, ease: "power1.inOut", onUpdate: () => window.scrollTo(0, pos.y) });
      for (let i = 0; i < N; i++) {
        const p = (i + HOLD_AT) / N;
        if (p <= now + 0.01) continue; // already past this stage
        glide(at(p), MOVE);
        tl.to({}, { duration: HOLD });
      }
      // Finish the build, then hand over to the next section.
      glide(top + el.offsetHeight, 1.4);
    };

    const start = () => {
      if (phase !== "armed" || touching) return;
      // Already past the construction (e.g. a restored scroll position): never pull the page back up.
      if (window.scrollY >= el.getBoundingClientRect().top + window.scrollY + el.offsetHeight - window.innerHeight - 4) {
        phase = "done";
        detach();
        return;
      }
      phase = "running";
      setTouring(true);
      // Line the section up first, then wait (briefly) for the 3D scene if it is still preparing.
      const top = el.getBoundingClientRect().top + window.scrollY;
      pos.y = window.scrollY;
      align = window.scrollY < top ? gsap.to(pos, { y: top, duration: 0.7, ease: "power2.out", onUpdate: () => window.scrollTo(0, pos.y) }) : null;
      let waited = 0;
      const check = () => {
        if (phase !== "running") return;
        if (readyRef.current || waited >= 6) {
          waitCall = null;
          run();
          return;
        }
        waited += 0.25;
        waitCall = gsap.delayedCall(0.25, check);
      };
      waitCall = gsap.delayedCall(align ? 0.75 : 0, check);
    };

    // Arm when the section top passes 35% of the screen on the way down; start once the
    // visitor's own scroll (finger + momentum) has come to rest.
    const onScroll = () => {
      if (phase !== "armed") return;
      window.clearTimeout(settle);
      settle = window.setTimeout(start, 350);
    };
    const takeOver = () => {
      if (phase === "running") end();
    };
    const onTouchStart = () => {
      touching = true;
      takeOver();
    };
    const onTouchEnd = () => {
      touching = false;
      onScroll();
    };
    const opts = { passive: true } as const;
    window.addEventListener("scroll", onScroll, opts);
    window.addEventListener("touchstart", onTouchStart, opts);
    window.addEventListener("touchend", onTouchEnd, opts);
    window.addEventListener("touchcancel", onTouchEnd, opts);
    window.addEventListener("wheel", takeOver, opts);
    window.addEventListener("keydown", takeOver);
    window.addEventListener("mousedown", takeOver);
    function detach() {
      window.clearTimeout(settle);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("wheel", takeOver);
      window.removeEventListener("keydown", takeOver);
      window.removeEventListener("mousedown", takeOver);
    }

    const arm = ScrollTrigger.create({
      trigger: el,
      start: "top 35%",
      onEnter: () => {
        if (phase !== "idle") return;
        phase = "armed";
        onScroll();
      },
      onLeaveBack: () => {
        if (phase === "armed") phase = "idle";
      },
    });

    return () => {
      arm.kill();
      tl?.kill();
      align?.kill();
      waitCall?.kill();
      detach();
    };
  }, []);

  // Mount the canvas shortly before the section arrives; render frames only while it is on screen.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const mount = () =>
      setView((v) => {
        if (v !== "idle") return v;
        if (hasWebGL()) return "3d";
        readyRef.current = true; // nothing to wait for
        return "fallback";
      });
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        mount();
        near.disconnect();
      },
      { rootMargin: "800px 0px" },
    );
    const vis = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    vis.observe(el);
    // Or earlier, while the browser is idle, so none of that work lands in the middle
    // of the visitor's scrolling.
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const cic = window.cancelIdleCallback ?? window.clearTimeout;
    let idle = 0;
    let wait = 0;
    let off = () => {};
    if (matches(DESKTOP)) {
      near.observe(el);
      wait = window.setTimeout(() => {
        idle = ric(mount, { timeout: 4000 });
      }, 2500);
    } else {
      // Phones (no hero 3D): fetch the scene's code behind the intro. During the 13 s
      // inauguration countdown (compositor-only CSS, so main-thread work can't stutter it)
      // build the scene early — at ~1.5 s, long before the 12.6 s scroll unlock, which a
      // long main-thread task straddling it would delay — so it is ready when the intro
      // ends. Without the intro (e.g. returning home), build as soon as the browser is idle.
      void import("@/components/hero/three/HouseScene");
      if (document.querySelector("[data-opening]")) {
        wait = window.setTimeout(() => {
          idle = ric(mount, { timeout: 500 });
        }, 1500);
      }
      off = onOpeningDone(() => {
        near.observe(el);
        idle = ric(mount, { timeout: 300 });
      });
    }
    return () => {
      near.disconnect();
      vis.disconnect();
      window.clearTimeout(wait);
      cic(idle);
      off();
    };
  }, []);

  const current = buildStages[stage];

  return (
    <section id={id} data-tone="dark" aria-labelledby={headingId} className="relative bg-[#1d2330] text-white">
      <div ref={track} className="relative h-[460svh] lg:h-[560svh]">
        <div className="sticky top-0 h-svh overflow-hidden">
          {/* The house */}
          {view !== "fallback" && <ScenePoster name="build" loading={view === "3d" && !ready} hidden={ready} />}
          {/* Own <ViewTransition default="none">: the lazy chunk arriving must not run the page cross-fade. */}
          {view === "3d" && (
            <ViewTransition default="none">
              <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
                <HouseScene
                  mode="build"
                  state={stateRef}
                  active={active}
                  onReady={() => {
                    readyRef.current = true;
                    setReady(true);
                  }}
                />
              </div>
            </ViewTransition>
          )}
          {view === "fallback" && (
            <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_40%,#3a4560,#1d2330_70%)]" />
          )}

          {/* Scrims keep the header and captions legible over a bright sky */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-black/55 to-transparent" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black/70 via-black/25 to-transparent lg:h-[45%]" />

          <div className="pointer-events-none absolute inset-0 flex flex-col px-4 pb-6 pt-28 sm:px-6 lg:px-10 lg:pb-10 lg:pt-32">
            {/* Title + indicator */}
            <div className="flex items-start justify-between gap-6">
              <div>
                <h2 id={headingId} className="text-[clamp(2rem,4.6vw,4.25rem)] font-light leading-[0.95] tracking-[-0.04em] [text-shadow:0_2px_24px_rgba(0,0,0,0.35)]">
                  {title}
                </h2>
              </div>
              <p aria-hidden="true" className="shrink-0 text-right font-mono text-[12px] uppercase tracking-[0.18em] text-white/85">
                <span className="text-[clamp(1.6rem,2.6vw,2.4rem)] font-light tracking-[-0.02em] text-white">{current.n}</span>
                <span className="ml-1">/ 05</span>
              </p>
            </div>

            {/* Current stage caption */}
            <div className="mt-auto grid gap-6 lg:grid-cols-12 lg:items-end">
              <div aria-live="polite" className="grid *:[grid-area:1/1] lg:col-span-5">
                {buildStages.map((s, i) => {
                  const on = i === stage;
                  return (
                    <div
                      key={s.n}
                      aria-hidden={!on}
                      className={`transition-[opacity,translate] duration-700 ease-out-expo ${on ? "opacity-100" : i < stage ? "-translate-y-4 opacity-0" : "translate-y-4 opacity-0"}`}
                    >
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/80">
                        stage <span className="text-magenta">{s.n}</span>
                      </p>
                      <h3 className="mt-3 text-[clamp(1.9rem,3.4vw,3.25rem)] font-light leading-none tracking-[-0.03em]">{s.title}</h3>
                      <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/85 sm:text-[16px]">{s.detail}</p>
                      {/* Backdrop blur only on desktop: over a live WebGL canvas it is re-computed every frame. */}
                      <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-black/35 px-3 py-1.5 text-[13px] text-white/90 ring-1 ring-white/15 lg:backdrop-blur-md">
                        <span aria-hidden="true" className="size-2 rounded-full bg-magenta shadow-[0_0_10px_#ca0edf]" />
                        Highlighted: {s.highlight}
                      </p>
                    </div>
                  );
                })}
              </div>
              <p ref={hint} aria-hidden="true" className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-white/80 lg:col-span-7 lg:block lg:text-right">
                scroll to build ↓
              </p>
            </div>

            {/* Progress */}
            <div aria-hidden="true" className="relative mt-6 h-[2px] bg-white/20">
              <span ref={fill} className="absolute inset-0 origin-left bg-magenta" style={{ scale: "0 1" }} />
              {buildStages.slice(1).map((s, i) => (
                <span key={s.n} className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-white/50" style={{ left: `${((i + 1) / N) * 100}%` }} />
              ))}
            </div>
            {/* Phones: during the automatic tour a status line; otherwise a subtle scroll cue (fades as soon as scrolling starts). */}
            {touring ? (
              <p role="status" className="mt-3 flex items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/80 lg:hidden">
                <span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-magenta motion-reduce:animate-none" />
                3d construction in progress
              </p>
            ) : (
              <p ref={hintMobile} aria-hidden="true" className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 lg:hidden">
                scroll to explore ↓
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
