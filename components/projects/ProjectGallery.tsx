"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { categoryLabel, photoSrc, projectCategories, projectPhotos, type CategoryId, type ProjectPhoto } from "@/lib/projects";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { lockScroll, unlockScroll } from "@/lib/scroll";

type Filter = "all" | CategoryId;

const count = (f: Filter) => (f === "all" ? projectPhotos.length : projectPhotos.filter((p) => p.category === f).length);

function StageChip({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white ring-1 ring-white/20 backdrop-blur-sm ${className}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-amber-400" />
      Work in progress
    </span>
  );
}

export function ProjectGallery() {
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<number | null>(null);

  const shown = filter === "all" ? projectPhotos : projectPhotos.filter((p) => p.category === filter);
  const current: ProjectPhoto | null = open === null ? null : (shown[open] ?? null);

  // Cards settle in whenever the filter changes.
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(gsap.utils.selector(root)("[data-card]"), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "expo.out", stagger: { amount: 0.35 } });
    },
    { scope: root, dependencies: [filter] },
  );

  // Drive the native modal dialog from state.
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open === null) {
      if (d.open) d.close();
      return;
    }
    if (!d.open) d.showModal();
    lockScroll("dialog");
    return () => unlockScroll("dialog");
  }, [open]);

  const close = () => {
    setOpen(null);
    requestAnimationFrame(() => lastTrigger.current?.focus());
  };
  const step = (dir: number) => setOpen((o) => (o === null ? o : (o + dir + shown.length) % shown.length));

  return (
    <div ref={root}>
      {/* Filters */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter photographs by category"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          {(["all", ...projectCategories.map((c) => c.id)] as Filter[]).map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setFilter(f);
                  setOpen(null);
                }}
                className={`inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 text-[14px] ring-1 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-magenta ${
                  active ? "bg-magenta text-white ring-magenta" : "bg-white/[0.03] text-paper/80 ring-white/15 hover:bg-white/[0.07] hover:text-white"
                }`}
              >
                {f === "all" ? "All Projects" : categoryLabel(f)}
                <span className={`font-mono text-[11px] ${active ? "text-white/80" : "text-paper/45"}`}>{count(f)}</span>
              </button>
            );
          })}
        </div>
        <p aria-live="polite" className="shrink-0 font-mono text-[11px] uppercase tracking-[0.16em] text-paper/55">
          Showing {shown.length} of {projectPhotos.length} photos
        </p>
      </div>

      {/* Grid */}
      <ul className="mt-7 grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {shown.map((p, i) => (
          <li key={`${p.category}-${p.n}`} data-card>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={`View larger: ${p.title}`}
              onClick={(e) => {
                lastTrigger.current = e.currentTarget;
                setOpen(i);
              }}
              className="group block w-full rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-magenta"
            >
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-graphite ring-1 ring-white/10 transition-shadow duration-500 group-hover:ring-magenta/50 group-hover:shadow-[0_18px_50px_-22px_rgba(202,14,223,0.6)]">
                <Image
                  src={photoSrc(p)}
                  alt={p.title}
                  fill
                  quality={72}
                  sizes="(min-width: 1280px) 23vw, (min-width: 1024px) 31vw, (min-width: 640px) 47vw, 100vw"
                  style={p.focus ? { objectPosition: p.focus } : undefined}
                  className="object-cover transition-[scale] duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                />
                {p.inProgress && <StageChip className="absolute left-3 top-3" />}
                <span aria-hidden="true" className="absolute bottom-3 right-3 grid size-9 place-items-center rounded-full bg-black/55 text-white opacity-0 ring-1 ring-white/25 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <Expand className="size-4" strokeWidth={1.75} />
                </span>
              </div>
              <p className="mt-3.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-magenta">{categoryLabel(p.category)}</p>
              <h3 className="mt-1 text-[16px] font-medium leading-snug text-white">{p.title}</h3>
            </button>
          </li>
        ))}
      </ul>

      {/* Lightbox */}
      <dialog
        ref={dialog}
        onClose={close}
        onClick={(e) => e.target === e.currentTarget && close()}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          else if (e.key === "ArrowLeft") step(-1);
        }}
        aria-labelledby="lightbox-title"
        className="m-auto h-[100svh] max-h-none w-screen max-w-none bg-transparent p-0 text-paper backdrop:bg-[#0c0a0e]/95 backdrop:backdrop-blur-sm"
      >
        {current && open !== null && (
          <div data-lenis-prevent className="flex h-full flex-col px-3 pb-4 pt-3 sm:px-6 sm:pb-6">
            <div className="flex items-center justify-between gap-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-paper/70">
                <span className="text-magenta">{String(open + 1).padStart(2, "0")}</span> / {String(shown.length).padStart(2, "0")}
              </p>
              <button type="button" onClick={close} aria-label="Close gallery" className="grid size-11 place-items-center rounded-full bg-white/10 ring-1 ring-white/20 transition-colors hover:bg-white/20">
                <X className="size-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="relative mt-3 min-h-0 flex-1" onClick={(e) => e.target === e.currentTarget && close()}>
              <Image
                key={photoSrc(current)}
                src={photoSrc(current)}
                alt={current.title}
                fill
                quality={72}
                sizes="100vw"
                className="photo-in object-contain"
              />
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous photo"
                className="absolute left-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white ring-1 ring-white/25 backdrop-blur-sm transition-colors hover:bg-magenta sm:left-2 sm:size-12"
              >
                <ArrowLeft className="size-5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next photo"
                className="absolute right-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white ring-1 ring-white/25 backdrop-blur-sm transition-colors hover:bg-magenta sm:right-2 sm:size-12"
              >
                <ArrowRight className="size-5" strokeWidth={1.75} />
              </button>
            </div>

            <div className="mx-auto mt-4 w-full max-w-3xl text-center">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-magenta">{categoryLabel(current.category)}</p>
              <h2 id="lightbox-title" className="mt-1.5 text-[clamp(1.1rem,2vw,1.5rem)] font-medium leading-snug text-white">
                {current.title}
              </h2>
              {current.inProgress && <StageChip className="mt-2.5" />}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
