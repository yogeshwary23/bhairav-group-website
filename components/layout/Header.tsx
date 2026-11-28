"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { LogoPlate } from "@/components/brand/Logo";
import { site } from "@/lib/content";
import { onOpeningDone } from "@/lib/opening";
import { lockScroll, unlockScroll } from "@/lib/scroll";

type Tone = "dark" | "light";
const PROBE_Y = 48; // px from top: which section sits under the header

export function Header() {
  const [revealed, setRevealed] = useState(false);
  const [tone, setTone] = useState<Tone>("dark");
  const [condensed, setCondensed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  // Enter once the opening curtain lifts (or right away on pages without one).
  useEffect(() => {
    if (document.querySelector("[data-opening]")) {
      return onOpeningDone(() => setRevealed(true));
    }
    const id = requestAnimationFrame(() => setRevealed(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Tone under the header + condensed (solid) state. The header never hides.
  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      setCondensed(window.scrollY > 40);
      let next: Tone = "dark";
      document.querySelectorAll<HTMLElement>("[data-tone]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= PROBE_Y && r.bottom > PROBE_Y) next = el.dataset.tone as Tone;
      });
      setTone(next);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  // Menu: scroll lock + Escape.
  useEffect(() => {
    if (!menuOpen) return;
    lockScroll("menu");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      unlockScroll("menu");
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // Next keeps hidden routes alive (<Activity>); never return to an open menu.
  useLayoutEffect(() => () => setMenuOpen(false), []);

  const dark = menuOpen || tone === "dark";
  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[translate,opacity] duration-700 ease-out-expo ${
          // Below lg the header is simply present from the first paint (under the intro) — no entrance motion.
          revealed ? "" : "lg:pointer-events-none lg:-translate-y-4 lg:opacity-0"
        }`}
      >
        {/* Bar: transparent over the hero, frosted once the page scrolls. */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 border-b backdrop-blur-xl transition-[background-color,border-color,opacity] duration-500 ${
            condensed && !menuOpen ? "opacity-100" : "opacity-0"
          } ${dark ? "border-white/10 bg-charcoal/72" : "border-ink/8 bg-paper/85"}`}
        />
        <div
          className={`relative flex items-center justify-between gap-6 px-4 transition-[padding] duration-500 ease-out-expo sm:px-6 lg:px-10 ${
            condensed && !menuOpen ? "py-2.5 lg:py-3" : "pb-2 pt-4 lg:pt-6"
          }`}
        >
          <Link
            href="/"
            onClick={closeMenu}
            aria-label={`${site.name} — home`}
            className={`block w-[clamp(96px,8.5vw,136px)] origin-top-left rounded-xl transition-[width,box-shadow] duration-700 ease-out-expo focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-magenta ${
              condensed && !menuOpen ? "w-[clamp(84px,6.5vw,104px)]" : ""
            } ${
              dark
                ? "shadow-[0_18px_50px_-18px_rgba(0,0,0,0.75)]"
                : "shadow-[0_0_0_1px_rgba(14,14,14,0.07)]"
            }`}
          >
            <LogoPlate />
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul
              className={`flex items-center gap-1 rounded-full p-1.5 ring-1 backdrop-blur-md transition-colors duration-500 ${
                dark ? "bg-white/[0.06] ring-white/10 text-paper/75" : "bg-white/70 ring-ink/10 text-ink/70"
              }`}
            >
              {site.nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`group relative flex items-center rounded-full px-4 py-2 text-[13px] tracking-wide transition-colors duration-300 ${
                      isActive(item.href)
                        ? dark
                          ? "bg-white/[0.1] text-white"
                          : "bg-ink/[0.06] text-ink"
                        : dark
                          ? "hover:bg-white/[0.08] hover:text-paper"
                          : "hover:bg-ink/[0.05] hover:text-ink"
                    }`}
                  >
                    <span
                      className={`absolute left-1.5 top-1/2 size-1 -translate-y-1/2 rounded-full bg-magenta transition-transform duration-300 group-hover:scale-100 ${
                        isActive(item.href) ? "scale-100" : "scale-0"
                      }`}
                    />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href={site.cta.href}
              onClick={closeMenu}
              className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-magenta px-4 text-[12px] tracking-wide text-white transition-colors duration-300 hover:bg-magenta-deep sm:h-11 sm:gap-2 sm:px-5 sm:text-[13px]"
            >
              {site.cta.label}
              <ArrowUpRight className="size-4" strokeWidth={1.5} />
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className={`relative grid size-11 place-items-center rounded-full ring-1 backdrop-blur-md transition-colors duration-500 lg:hidden ${
                dark ? "bg-white/[0.06] ring-white/15 text-paper" : "bg-white/70 ring-ink/10 text-ink"
              }`}
            >
              <span
                className={`absolute h-px w-4 bg-current transition-transform duration-500 ease-out-expo ${
                  menuOpen ? "rotate-45" : "-translate-y-[3px]"
                }`}
              />
              <span
                className={`absolute h-px w-4 bg-current transition-transform duration-500 ease-out-expo ${
                  menuOpen ? "-rotate-45" : "translate-y-[3px]"
                }`}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / tablet menu */}
      <div
        id="site-menu"
        inert={!menuOpen}
        className={`fixed inset-0 z-40 bg-charcoal text-paper transition-[clip-path] duration-[900ms] ease-out-expo lg:hidden ${
          menuOpen ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <div data-lenis-prevent className="flex h-full flex-col justify-between gap-10 overflow-y-auto px-4 pb-8 pt-28 sm:px-6">
          <ul>
            {site.nav.map((item, i) => (
              <li key={item.href} className="overflow-hidden border-b border-white/10">
                <Link
                  href={item.href}
                  onClick={closeMenu}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  style={{ transitionDelay: menuOpen ? `${180 + i * 60}ms` : "0ms" }}
                  className={`flex items-baseline gap-4 py-3.5 text-[clamp(2rem,8.5vw,3.5rem)] font-light leading-none tracking-[-0.03em] transition-[translate,opacity] duration-700 ease-out-expo ${
                    menuOpen ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
                  }`}
                >
                  <span className="font-mono text-[11px] tracking-[0.18em] text-magenta">0{i + 1}</span>
                  <span className={isActive(item.href) ? "text-white" : "text-paper/70"}>{item.label}</span>
                  {isActive(item.href) && <span className="ml-auto size-2 self-center rounded-full bg-magenta" />}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-grey">{site.tagline}</p>
          </div>
        </div>
      </div>
    </>
  );
}
