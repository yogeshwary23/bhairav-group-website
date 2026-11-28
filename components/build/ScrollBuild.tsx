"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, ViewTransition, type ReactNode } from "react";
import { buildStages } from "@/lib/content";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { DESKTOP, useMediaQuery } from "@/lib/media";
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
 * The pin releases after the finished house.
 *
 * Below lg (phones, small tablets) there is no 3D and no pinning: the same five
 * stages are laid out as a normal list, so touch scrolling is never held up.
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
  const stateRef = useRef(createHeroState(0));
  const desktop = useMediaQuery(DESKTOP);

  const [stage, setStage] = useState(0);
  const stageRef = useRef(0);
  const [view, setView] = useState<"idle" | "3d" | "fallback">("idle");
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);

  // Scroll → build (desktop only). ScrollTrigger reads Lenis' smoothed scroll; the
  // scene then damps toward the target, so motion stays smooth in both directions.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DESKTOP, () => {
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
            if (hint.current) hint.current.style.opacity = String(Math.max(0, 1 - self.progress * 25));
          },
        });
        return () => st.kill();
      });
      return () => mm.revert();
    },
    { scope: track },
  );

  // Mount the canvas shortly before the section arrives; render frames only while it is on screen.
  useEffect(() => {
    if (!desktop) return;
    const el = track.current;
    if (!el) return;
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setView((v) => (v === "idle" ? (hasWebGL() ? "3d" : "fallback") : v));
        near.disconnect();
      },
      { rootMargin: "800px 0px" },
    );
    const vis = new IntersectionObserver(([e]) => setActive(e.isIntersecting));
    near.observe(el);
    vis.observe(el);
    // Or earlier, once the page has settled: set the scene up while the browser is
    // idle so none of that work lands in the middle of the visitor's scrolling.
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const cic = window.cancelIdleCallback ?? window.clearTimeout;
    let idle = 0;
    const wait = window.setTimeout(() => {
      idle = ric(() => setView((v) => (v === "idle" ? (hasWebGL() ? "3d" : "fallback") : v)), { timeout: 4000 });
    }, 2500);
    return () => {
      near.disconnect();
      vis.disconnect();
      window.clearTimeout(wait);
      cic(idle);
    };
  }, [desktop]);

  const current = buildStages[stage];
  const show3d = desktop && view === "3d";

  return (
    <section id={id} data-tone="dark" aria-labelledby={headingId} className="relative bg-[#1d2330] text-white">
      <div ref={track} className="relative lg:h-[560svh]">
        <div className="relative lg:sticky lg:top-0 lg:h-svh lg:overflow-hidden">
          {/* The house (desktop) */}
          {desktop && view !== "fallback" && <ScenePoster name="build" loading={show3d && !ready} hidden={ready} />}
          {/* Own <ViewTransition default="none">: the lazy chunk arriving must not run the page cross-fade. */}
          {show3d && (
            <ViewTransition default="none">
              <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
                <HouseScene mode="build" state={stateRef} active={active} onReady={() => setReady(true)} />
              </div>
            </ViewTransition>
          )}
          {/* Plain backdrop: phones / small tablets, or desktops without WebGL */}
          <div
            aria-hidden="true"
            className={`absolute inset-0 bg-[radial-gradient(ellipse_at_60%_40%,#3a4560,#1d2330_70%)] ${desktop && view !== "fallback" ? "hidden" : ""}`}
          />

          {/* Scrims keep the header and captions legible over a bright sky */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 hidden h-56 bg-gradient-to-b from-black/55 to-transparent lg:block" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[45%] bg-gradient-to-t from-black/70 via-black/25 to-transparent lg:block" />

          <div className="relative flex flex-col px-4 py-20 sm:px-6 sm:py-24 lg:pointer-events-none lg:absolute lg:inset-0 lg:px-10 lg:pb-10 lg:pt-32">
            {/* Title + indicator */}
            <div className="flex items-start justify-between gap-6">
              <div>
                <h2 id={headingId} className="text-[clamp(2rem,4.6vw,4.25rem)] font-light leading-[0.95] tracking-[-0.04em] [text-shadow:0_2px_24px_rgba(0,0,0,0.35)]">
                  {title}
                </h2>
              </div>
              <p aria-hidden="true" className="hidden shrink-0 text-right font-mono text-[12px] uppercase tracking-[0.18em] text-white/85 lg:block">
                <span className="text-[clamp(1.6rem,2.6vw,2.4rem)] font-light tracking-[-0.02em] text-white">{current.n}</span>
                <span className="ml-1">/ 05</span>
              </p>
            </div>

            {/* Stage captions: one at a time on desktop, all five as a list below lg */}
            <div className="mt-12 grid gap-6 lg:mt-auto lg:grid-cols-12 lg:items-end">
              <ol aria-live={desktop ? "polite" : undefined} className="flex flex-col gap-10 lg:col-span-5 lg:grid lg:gap-0 lg:*:[grid-area:1/1]">
                {buildStages.map((s, i) => {
                  const on = i === stage;
                  return (
                    <li
                      key={s.n}
                      aria-hidden={desktop ? !on : undefined}
                      className={`border-t border-white/15 pt-8 lg:border-0 lg:pt-0 lg:transition-[opacity,translate] lg:duration-700 lg:ease-out-expo ${
                        on ? "lg:opacity-100" : i < stage ? "lg:-translate-y-4 lg:opacity-0" : "lg:translate-y-4 lg:opacity-0"
                      }`}
                    >
                      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/80">
                        stage <span className="text-magenta">{s.n}</span>
                      </p>
                      <h3 className="mt-3 text-[clamp(1.9rem,3.4vw,3.25rem)] font-light leading-none tracking-[-0.03em]">{s.title}</h3>
                      <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/85 sm:text-[16px]">{s.detail}</p>
                      <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-black/35 px-3 py-1.5 text-[13px] text-white/90 ring-1 ring-white/15 lg:backdrop-blur-md">
                        <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-magenta shadow-[0_0_10px_#ca0edf]" />
                        highlighted: {s.highlight}
                      </p>
                    </li>
                  );
                })}
              </ol>
              <p ref={hint} aria-hidden="true" className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-white/80 lg:col-span-7 lg:block lg:text-right">
                scroll to build ↓
              </p>
            </div>

            {/* Progress (desktop) */}
            <div aria-hidden="true" className="relative mt-6 hidden h-[2px] bg-white/20 lg:block">
              <span ref={fill} className="absolute inset-0 origin-left bg-magenta" style={{ scale: "0 1" }} />
              {buildStages.slice(1).map((s, i) => (
                <span key={s.n} className="absolute top-1/2 h-2 w-px -translate-y-1/2 bg-white/50" style={{ left: `${((i + 1) / N) * 100}%` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
