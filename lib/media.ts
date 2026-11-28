"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Breakpoint for the full experience (3D scenes, scroll-driven camera).
 * Matches Tailwind's `lg`. Below it, phones and small tablets get the same
 * content without WebGL or scroll pinning.
 */
export const DESKTOP = "(min-width: 1024px)";

export const matches = (query: string) => typeof window !== "undefined" && window.matchMedia(query).matches;

/** Live media-query match. Always `false` during SSR and hydration, then the real value. */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (cb: () => void) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}
