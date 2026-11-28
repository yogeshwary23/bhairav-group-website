"use client";

import { useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/**
 * Scroll reveals for server-rendered sections. Inside the scope:
 *  - `[data-split]`  headings rise line by line through a mask
 *  - `[data-reveal]` elements fade up, batched as they enter
 *  - `[data-draw]`   SVGs draw their strokes (paths need pathLength="1")
 * Content is fully visible without JS; nothing is hidden before hydration.
 */
export function Reveal({ children, className, id, tone, as: Tag = "div", label }: {
  children: ReactNode;
  className?: string;
  id?: string;
  tone?: "dark" | "light";
  as?: "div" | "section" | "main" | "article";
  label?: string;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);

      q("[data-split]").forEach((el) => {
        const split = SplitText.create(el, { type: "lines", mask: "lines" });
        gsap.from(split.lines, {
          yPercent: 110,
          duration: 1.3,
          ease: "expo.out",
          stagger: 0.09,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
          onComplete: () => split.revert(),
        });
      });

      const items = q("[data-reveal]");
      if (items.length) {
        gsap.set(items, { autoAlpha: 0, y: 26 });
        ScrollTrigger.batch(items, {
          start: "top 90%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.07, overwrite: true }),
        });
      }

      q("[data-draw]").forEach((svg) => {
        const strokes = svg.querySelectorAll("[pathLength]:not([stroke-dasharray])");
        const dashed = svg.querySelectorAll("[stroke-dasharray]");
        if (dashed.length) gsap.from(dashed, { opacity: 0, duration: 1.2, delay: 0.8, scrollTrigger: { trigger: svg, start: "top 85%", once: true } });
        gsap.fromTo(
          strokes,
          { strokeDasharray: 1, strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            duration: 2,
            ease: "power2.inOut",
            stagger: 0.04,
            scrollTrigger: { trigger: svg, start: "top 85%", once: true },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <Tag ref={root as never} id={id} data-tone={tone} aria-label={label} className={className}>
      {children}
    </Tag>
  );
}
