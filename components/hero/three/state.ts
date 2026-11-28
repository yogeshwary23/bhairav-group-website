/**
 * Scene state and small math helpers with NO three.js dependency, so the DOM
 * side (Hero, ScrollBuild) can import them without pulling three.js into the
 * page's main bundle. The 3D scene itself is still loaded lazily.
 */

/** Mutable state shared between the DOM (scroll / drag) and the render loop. */
export type HeroState = {
  /** Scroll progress target, 0 → 1, written by ScrollTrigger. */
  target: number;
  /** Smoothed progress read by every animated part. */
  p: number;
  /** Drag rotation (radians), target and smoothed. */
  yawTarget: number;
  yaw: number;
  /** Pointer position, -1 → 1, for a little parallax. */
  px: number;
  py: number;
  /** performance.now() of the last drag / view change; idle drift waits for it. */
  lastInput: number;
  /** Camera-path progress (hero presentation), target and smoothed. */
  vTarget: number;
  v: number;
  /** Requests a frame from the (demand-driven) canvas after an external change. */
  kick?: () => void;
};

export const createHeroState = (build = 0): HeroState => ({
  target: build,
  p: build,
  yawTarget: 0,
  yaw: 0,
  px: 0,
  py: 0,
  lastInput: -1e9,
  vTarget: 0,
  v: 0,
});

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Local 0→1 progress of `p` between `a` and `b`. */
export const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
