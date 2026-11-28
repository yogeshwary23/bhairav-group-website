"use client";

/**
 * Keeps React's <ViewTransition> quiet when the browser skips a transition
 * because the tab is hidden.
 *
 * React deliberately ignores the InvalidStateErrors that browsers raise when a
 * view transition can't run in a hidden document, but it matches them by exact
 * message. Newer Chrome builds append detail (e.g. "Transition was aborted
 * because of invalid state. Document hidden"), so React no longer recognises
 * the error and reports a harmless skipped transition as a recoverable runtime
 * error. The DOM update itself is still applied either way.
 *
 * This wraps document.startViewTransition so those specific rejections carry
 * the exact message React expects. Every other error passes through unchanged,
 * and visible-tab transitions behave exactly as before — except while the
 * homepage intro overlay is on screen, when they are skipped (see below).
 */

/** Messages React treats as an expected, ignorable skip (react-dom customizeViewTransitionError). */
const IGNORABLE = [
  "Transition was aborted because of invalid state",
  "View transition was skipped because document visibility state is hidden.",
  "Skipping view transition because document visibility state has become hidden.",
  "Skipping view transition because viewport size changed.",
];

function normalise(error: unknown): never {
  if (error instanceof DOMException && error.name === "InvalidStateError") {
    const known = IGNORABLE.find((m) => error.message !== m && error.message.startsWith(m.replace(/\.$/, "")));
    if (known) throw new DOMException(known, "InvalidStateError");
  }
  throw error;
}

type Patched = Document & { __vtGuard?: true };

if (typeof document !== "undefined" && typeof document.startViewTransition === "function" && !(document as Patched).__vtGuard) {
  (document as Patched).__vtGuard = true;
  const native = document.startViewTransition;

  document.startViewTransition = function (this: Document, ...args: Parameters<Document["startViewTransition"]>) {
    const transition = native.apply(this, args);
    // While the inauguration intro covers the page, a page cross-fade (e.g. from a lazy
    // 3D scene arriving behind it) would show the homepage through the countdown. No
    // route change can happen then, so skip it: the DOM update still applies at once.
    // Our own skip is reported to React as the ignorable "invalid state" skip.
    const skipped = !!document.querySelector("[data-opening]");
    const settle = (error: unknown): never => {
      if (skipped && error instanceof DOMException && error.name === "AbortError") throw new DOMException(IGNORABLE[0], "InvalidStateError");
      return normalise(error);
    };
    // One wrapped promise per property, so repeated reads see the same object.
    const ready = transition.ready.catch(settle);
    const finished = transition.finished.catch(settle);
    const updateCallbackDone = transition.updateCallbackDone.catch(settle);
    if (skipped) transition.skipTransition();
    return new Proxy(transition, {
      get(target, prop) {
        if (prop === "ready") return ready;
        if (prop === "finished") return finished;
        if (prop === "updateCallbackDone") return updateCallbackDone;
        const value = Reflect.get(target, prop, target);
        return typeof value === "function" ? value.bind(target) : value;
      },
    });
  } as Document["startViewTransition"];
}

export function ViewTransitionGuard() {
  return null;
}
