import type Lenis from "lenis";

/**
 * Shared smooth-scroll instance plus a reason-counted scroll lock,
 * so the opening sequence and the mobile menu can't unlock each other.
 */
let lenis: Lenis | null = null;
const locks = new Set<string>();

function apply() {
  const locked = locks.size > 0;
  document.documentElement.classList.toggle("scroll-locked", locked);
  if (!lenis) return;
  if (locked) lenis.stop();
  else lenis.start();
}

export function registerLenis(instance: Lenis | null) {
  lenis = instance;
  if (instance) apply();
}

export const getLenis = () => lenis;

export function lockScroll(reason: string) {
  locks.add(reason);
  apply();
}

export function unlockScroll(reason: string) {
  locks.delete(reason);
  apply();
}
