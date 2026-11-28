/**
 * Tiny signal for "the opening sequence has finished", so the header and
 * hero can start their entrance exactly as the curtain lifts.
 * Module-level on purpose: it survives client navigations, so the opening
 * only plays once per page load.
 */
let done = false;
const listeners = new Set<() => void>();

export const isOpeningDone = () => done;

export function markOpeningDone() {
  if (done) return;
  done = true;
  listeners.forEach((cb) => cb());
  listeners.clear();
}

/** Runs `cb` once the opening is done (immediately if it already is). Returns an unsubscribe. */
export function onOpeningDone(cb: () => void) {
  if (done) {
    cb();
    return () => {};
  }
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
