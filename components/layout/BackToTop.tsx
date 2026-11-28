"use client";

import { ArrowUp } from "lucide-react";
import { getLenis } from "@/lib/scroll";

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => {
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(0, { duration: 1.6 });
        else window.scrollTo({ top: 0, behavior: "smooth" });
      }}
      className="group inline-flex w-fit items-center gap-2 transition-colors duration-300 hover:text-magenta"
    >
      Back to top
      <ArrowUp className="size-3.5 transition-transform duration-500 ease-out-expo group-hover:-translate-y-0.5" strokeWidth={1.5} />
    </button>
  );
}
