/**
 * Rendering quality for the 3D scenes, decided once per session from what
 * the device reports (GPU renderer string, cores, memory, screen) — the
 * scenes look the same at every tier; lower tiers just spend less GPU on
 * pixel density, ambient occlusion, MSAA and shadow resolution.
 *
 *   high    discrete / Apple-silicon GPUs on desktop
 *   medium  integrated laptop GPUs (Intel UHD / Iris, AMD APUs), 4-core machines
 *   low     phones, tablets, software renderers
 */
export type Tier = "high" | "medium" | "low";

export type Quality = {
  tier: Tier;
  /** Maximum device-pixel ratio [hero, build]. */
  dpr: [number, number];
  ao: boolean;
  msaa: number;
  shadow: number;
  /** Slow cinematic idle drift in the hero (continuous rendering). */
  drift: boolean;
};

const PRESETS: Record<Tier, Omit<Quality, "tier" | "dpr"> & { dpr: [number, number] }> = {
  high: { dpr: [1.6, 1.4], ao: true, msaa: 4, shadow: 4096, drift: true },
  medium: { dpr: [1.25, 1.15], ao: false, msaa: 2, shadow: 2048, drift: true },
  low: { dpr: [1.25, 1.1], ao: false, msaa: 0, shadow: 1024, drift: false },
};

let cached: Quality | null = null;

function gpuName(): string {
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    if (!gl) return "";
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return name;
  } catch {
    return "";
  }
}

export function getQuality(): Quality {
  if (cached) return cached;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const mobile = window.matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 900;
  const gpu = gpuName();
  let tier: Tier;
  if (mobile || /swiftshader|llvmpipe|software|basic render|mali|adreno|powervr/i.test(gpu)) tier = "low";
  else if (/intel|uhd|iris|radeon\(tm\) graphics|radeon graphics|vega \d+ graphics/i.test(gpu)) tier = "medium";
  else tier = "high";
  // Few cores or little memory: one step down.
  if (tier !== "low" && ((nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4)) tier = tier === "high" ? "medium" : "low";
  const p = PRESETS[tier];
  const dpr = window.devicePixelRatio || 1;
  cached = { tier, ...p, dpr: [Math.min(dpr, p.dpr[0]), Math.min(dpr, p.dpr[1])] };
  return cached;
}
