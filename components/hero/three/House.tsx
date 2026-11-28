"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Box, Grow, seg, Static, useHeroState, useSceneKey, type Range } from "./core";
import { getMaterials, type Materials } from "./materials";
import { Car } from "./Car";
import { Bollard, Grass, Hedge, Palm, Planted, Potted, Shrub, Wash } from "./Landscape";
import { beamSpans, Excavation, Rebar, SurveyKit } from "./SiteWorks";

/*
 * Contemporary two-storey villa (≈ 18 × 11 m) on a 23 × 19.5 m plot.
 * Units are metres; +z faces the road.
 *
 * Elevation, left → right:
 *   · double car porch with a deep white fascia and timber soffit; open
 *     terrace above with a stone-clad wall under a thin canopy
 *   · entrance: timber pivot door with glass sidelights, steps, and a
 *     double-height screen of timber fins above
 *   · living wing: full-height glazing in a grey-stone frame, a planter,
 *     a glass balcony and a deep roof overhang with a timber soffit
 *
 * Construction stages (p = 0 → 1) drive the five-stage construction journey
 * section; the hero renders the finished house (p = 1).
 */

const T = 0.23;
const PL = 0.75; // plinth level
const GF: Range = [PL, 3.75];
const FF: Range = [4.0, 7.1];
const ROOF: Range = [7.1, 7.4];
const CABIN: Range = [7.4, 10.0];

type Opening = { a: Range; y: Range; kind: "window" | "door" | "slide" };
type WallDef = { axis: "x" | "z"; at: number; span: Range; y: Range; inward: 1 | -1; openings?: Opening[] };

const backWindows = (y: Range): Opening[] => [
  { a: [-8, -6.6], y, kind: "window" },
  { a: [-1.5, -0.3], y, kind: "window" },
  { a: [3.3, 4.7], y, kind: "window" },
  { a: [6.2, 7.6], y, kind: "window" },
];

const W = {
  porchBack: { axis: "x", at: -1.5, span: [-9.5, -3.2], y: GF, inward: -1, openings: [{ a: [-5.2, -4.2], y: [PL, 3.0], kind: "door" }] },
  gfLeft: { axis: "z", at: -9.5, span: [-6, -1.5], y: GF, inward: 1, openings: [{ a: [-4.6, -2.8], y: [1.5, 2.9], kind: "window" }] },
  gfBack: { axis: "x", at: -6, span: [-9.5, 8.6], y: GF, inward: 1, openings: backWindows([1.6, 2.9]) },
  porchSide: { axis: "z", at: -3.2, span: [-1.5, 2.4], y: GF, inward: 1, openings: [{ a: [0.0, 1.6], y: [1.5, 2.9], kind: "window" }] },
  entrance: { axis: "x", at: 2.4, span: [-3.2, 0.6], y: GF, inward: -1, openings: [
    { a: [-2.75, -2.15], y: [PL, 3.45], kind: "window" },
    { a: [-2.05, -0.75], y: [PL, 3.45], kind: "door" },
    { a: [-0.65, -0.05], y: [PL, 3.45], kind: "window" },
  ] },
  entranceReturn: { axis: "z", at: 0.6, span: [2.4, 3.0], y: GF, inward: 1 },
  living: { axis: "x", at: 3.0, span: [0.6, 8.6], y: GF, inward: -1, openings: [{ a: [3.2, 7.6], y: [PL, 3.5], kind: "slide" }] },
  gfRight: { axis: "z", at: 8.6, span: [-6, 3.0], y: GF, inward: -1, openings: [
    { a: [-4.5, -2.9], y: [1.5, 2.9], kind: "window" },
    { a: [-0.5, 1.5], y: [1.5, 2.9], kind: "window" },
  ] },

  ffLeftFront: { axis: "x", at: -0.5, span: [-9.5, -3.2], y: FF, inward: -1, openings: [
    { a: [-7.4, -5.6], y: [4.6, 6.6], kind: "window" },
    { a: [-4.6, -3.65], y: [4.0, 6.6], kind: "slide" },
  ] },
  ffLeft: { axis: "z", at: -9.5, span: [-6, -0.5], y: FF, inward: 1, openings: [{ a: [-4.2, -2.4], y: [4.8, 6.4], kind: "window" }] },
  ffCentreSide: { axis: "z", at: -3.2, span: [-0.5, 3.6], y: FF, inward: 1, openings: [{ a: [0.5, 2.2], y: [4.8, 6.4], kind: "window" }] },
  ffCentreFront: { axis: "x", at: 3.6, span: [-3.2, 0.6], y: FF, inward: -1, openings: [{ a: [-2.4, -0.4], y: [4.2, 6.9], kind: "window" }] },
  ffCentreReturn: { axis: "z", at: 0.6, span: [2.4, 3.6], y: FF, inward: 1 },
  ffRightFront: { axis: "x", at: 2.4, span: [0.6, 8.6], y: FF, inward: -1, openings: [{ a: [1.6, 6.8], y: [4.0, 6.85], kind: "slide" }] },
  ffRight: { axis: "z", at: 8.6, span: [-6, 2.4], y: FF, inward: -1, openings: [
    { a: [-4.5, -2.9], y: [4.6, 6.4], kind: "window" },
    { a: [-0.5, 1.5], y: [4.6, 6.4], kind: "window" },
  ] },
  ffBack: { axis: "x", at: -6, span: [-9.5, 8.6], y: FF, inward: 1, openings: backWindows([4.8, 6.2]) },
} satisfies Record<string, WallDef>;

const WALLS_GF: WallDef[] = [W.porchBack, W.gfLeft, W.gfBack, W.porchSide, W.entrance, W.entranceReturn, W.living, W.gfRight];
const WALLS_FF: WallDef[] = [W.ffLeftFront, W.ffLeft, W.ffCentreSide, W.ffCentreFront, W.ffCentreReturn, W.ffRightFront, W.ffRight, W.ffBack];
const WALLS_CABIN: WallDef[] = [
  { axis: "x", at: -1.4, span: [-3.0, 0.4], y: CABIN, inward: -1 },
  { axis: "x", at: -5.6, span: [-3.0, 0.4], y: CABIN, inward: 1 },
  { axis: "z", at: -3.0, span: [-5.6, -1.4], y: CABIN, inward: 1 },
  { axis: "z", at: 0.4, span: [-5.6, -1.4], y: CABIN, inward: -1, openings: [{ a: [-3.4, -2.5], y: [7.4, 9.6], kind: "door" }] },
];

const COLS_GF: [number, number][] = [
  [-9.35, -5.85], [-9.35, -1.65], [-6.35, -5.85], [-6.35, -1.65], [-3.05, -5.85], [-3.05, -1.65], [-3.05, 2.25],
  [0.75, 2.85], [2.9, 2.85], [8.45, 2.85], [8.45, -1.0], [8.45, -5.85], [0.75, -5.85], [0.75, -1.65], [5.4, -5.85], [5.4, -1.65],
];
const PORCH_COLS: [number, number][] = [[-9.25, 4.75], [-3.45, 4.75]];
const COLS_FF: [number, number][] = [
  [-9.35, -5.85], [-9.35, -0.65], [-6.35, -5.85], [-3.05, -5.85], [-3.05, -0.65], [-3.05, 3.45], [0.75, 3.45],
  [0.75, 2.55], [8.45, 2.25], [8.45, -1.0], [8.45, -5.85], [0.75, -5.85], [5.4, -5.85],
];
const ALL_GF = [...COLS_GF, ...PORCH_COLS];
const BEAMS_GF = beamSpans(COLS_GF);
const BEAMS_FF = beamSpans(COLS_FF);
const PLOT = { x: [-11.4, 11.4] as Range, z: [-9.4, 10] as Range };

const COLS_CABIN: [number, number][] = [[-2.85, -5.45], [-2.85, -1.55], [0.25, -5.45], [0.25, -1.55]];

const SLAB_1: [Range, Range][] = [
  [[-9.6, -3.2], [-6.0, 5.1]],
  [[-3.2, 0.6], [-6.0, 3.6]],
  [[0.6, 8.6], [-6.0, 3.9]],
];
const SLAB_ROOF: [Range, Range][] = [
  [[-9.6, -3.2], [-6.1, 0.6]],
  [[-3.2, 0.6], [-6.1, 3.9]],
  [[0.6, 8.9], [-6.3, 4.4]],
];

/* ── wall geometry helpers ────────────────────────────────────────────── */

function pieces(w: WallDef) {
  const out: { a: Range; y: Range }[] = [];
  let cursor = w.span[0];
  for (const o of [...(w.openings ?? [])].sort((p, q) => p.a[0] - q.a[0])) {
    if (o.a[0] > cursor) out.push({ a: [cursor, o.a[0]], y: w.y });
    if (o.y[0] > w.y[0]) out.push({ a: o.a, y: [w.y[0], o.y[0]] });
    if (o.y[1] < w.y[1]) out.push({ a: o.a, y: [o.y[1], w.y[1]] });
    cursor = o.a[1];
  }
  if (cursor < w.span[1]) out.push({ a: [cursor, w.span[1]], y: w.y });
  return out;
}

function clip(w: WallDef, span: Range, y: Range = w.y): WallDef {
  const openings = (w.openings ?? [])
    .filter((o) => o.a[0] >= span[0] && o.a[1] <= span[1])
    .map((o) => ({ ...o, y: [Math.max(o.y[0], y[0]), Math.min(o.y[1], y[1])] as Range }))
    .filter((o) => o.y[1] > o.y[0]);
  return { ...w, span, y, openings };
}

/** Depth range measured inward from the exterior face (negative = outside). */
const depth = (w: WallDef, d0: number, d1: number): Range => {
  const a = w.at + w.inward * d0, b = w.at + w.inward * d1;
  return a < b ? [a, b] : [b, a];
};
const place = (w: WallDef, a: Range, d: Range) => (w.axis === "x" ? { x: a, z: d } : { x: d, z: a });
/** World point on a wall: `a` along it, `d` inward from the exterior face. */
const point = (w: WallDef, a: number, d: number): [number, number] => {
  const c = w.at + w.inward * d;
  return w.axis === "x" ? [a, c] : [c, a];
};
/** Rotation that turns a +z-facing plane to face out of the wall. */
const faceOut = (w: WallDef) => (w.axis === "x" ? (w.inward === -1 ? 0 : Math.PI) : w.inward === -1 ? Math.PI / 2 : -Math.PI / 2);

function WallShell({ walls, d0, d1, material }: { walls: WallDef[]; d0: number; d1: number; material: THREE.Material }) {
  return (
    <>
      {walls.flatMap((w, wi) =>
        pieces(w).map((p, i) => <Box key={`${wi}-${i}`} {...place(w, p.a, depth(w, d0, d1))} y={p.y} material={material} />),
      )}
    </>
  );
}

/** Frames, glass, doors and the lit room behind every opening. */
function Fittings({ walls, m }: { walls: WallDef[]; m: Materials }) {
  const F = 0.055;
  return (
    <>
      {walls.flatMap((w, wi) =>
        (w.openings ?? []).map((o, oi) => {
          const mid = depth(w, -0.02, T);
          const [a0, a1] = o.a, [y0, y1] = o.y;
          const wide = a1 - a0;
          const bars: { a: Range; y: Range }[] = [
            { a: [a0, a0 + F], y: o.y },
            { a: [a1 - F, a1], y: o.y },
            { a: o.a, y: [y1 - F, y1] },
          ];
          if (o.kind !== "door") bars.push({ a: o.a, y: [y0, y0 + F] });
          if (o.kind === "slide" || (o.kind === "window" && wide > 1.7)) {
            const n = Math.max(1, Math.round(wide / 1.5) - 1);
            for (let k = 1; k <= n; k++) {
              const c = a0 + (wide * k) / (n + 1);
              bars.push({ a: [c - F / 2, c + F / 2], y: o.y });
            }
          }
          const [px, pz] = point(w, (a0 + a1) / 2, T + 1.2);
          const roomH = Math.min(y1 + 0.3, w.y[1]) - Math.max(y0 - 0.3, w.y[0]);
          return (
            <group key={`${wi}-${oi}`}>
              {bars.map((b, i) => (
                <Box key={i} {...place(w, b.a, mid)} y={b.y} material={m.metal} cast={false} />
              ))}
              {o.kind === "door" ? (
                <>
                  <Box {...place(w, [a0 + F, a1 - F], depth(w, T * 0.3, T * 0.6))} y={[y0, y1 - F]} material={m.door} />
                  <Box {...place(w, [a1 - F - 0.24, a1 - F - 0.2], depth(w, T * 0.1, T * 0.3))} y={[y0 + 0.5, y0 + 2.1]} material={m.chrome} cast={false} />
                </>
              ) : (
                <>
                  <Box {...place(w, [a0 + F, a1 - F], depth(w, T * 0.49, T * 0.51))} y={[y0 + F, y1 - F]} material={m.glass} cast={false} receive={false} />
                  <mesh material={m.interior} position={[px, (Math.max(y0 - 0.3, w.y[0]) + Math.min(y1 + 0.3, w.y[1])) / 2, pz]} rotation-y={faceOut(w)}>
                    <planeGeometry args={[wide + 1.2, roomH]} />
                  </mesh>
                </>
              )}
              {o.kind === "window" && y0 > w.y[0] + 0.05 && (
                <Box {...place(w, [a0 - 0.04, a1 + 0.04], depth(w, -0.07, 0))} y={[y0 - 0.04, y0]} material={m.granite} cast={false} />
              )}
            </group>
          );
        }),
      )}
    </>
  );
}

/** Projecting frame around an opening. */
function Surround({ w, a, y, out, t, material }: { w: WallDef; a: Range; y: Range; out: number; t: number; material: THREE.Material }) {
  const d = depth(w, -out, 0.01);
  return (
    <>
      <Box {...place(w, [a[0] - t, a[1] + t], d)} y={[y[1], y[1] + t]} material={material} />
      <Box {...place(w, [a[0] - t, a[1] + t], d)} y={[y[0] - t, y[0]]} material={material} />
      <Box {...place(w, [a[0] - t, a[0]], d)} y={y} material={material} />
      <Box {...place(w, [a[1], a[1] + t], d)} y={y} material={material} />
    </>
  );
}

/** Up/down wall sconce: a slim dark body and two painted light cones. */
function Sconce({ w, a, y }: { w: WallDef; a: number; y: number }) {
  const m = getMaterials(useSceneKey());
  const [wx, wz] = point(w, a, -0.035);
  return (
    <>
      <Box {...place(w, [a - 0.05, a + 0.05], depth(w, -0.13, -0.02))} y={[y - 0.16, y + 0.16]} material={m.dark} cast={false} />
      <Box {...place(w, [a - 0.035, a + 0.035], depth(w, -0.135, -0.125))} y={[y - 0.14, y + 0.14]} material={m.lamp} cast={false} />
      <Wash at={[wx, y + 0.14, wz]} rotY={faceOut(w)} w={0.9} h={1.5} up />
      <Wash at={[wx, y - 0.14, wz]} rotY={faceOut(w)} w={0.9} h={1.3} />
    </>
  );
}

function Rail({ axis, at, span, y, m }: { axis: "x" | "z"; at: number; span: Range; y: Range; m: Materials }) {
  const pos = (d: Range, a: Range) => (axis === "x" ? { x: a, z: d } : { x: d, z: a });
  return (
    <>
      <Box {...pos([at - 0.012, at + 0.012], span)} y={[y[0] + 0.04, y[1] - 0.04]} material={m.railGlass} cast={false} receive={false} />
      <Box {...pos([at - 0.03, at + 0.03], span)} y={[y[1] - 0.04, y[1]]} material={m.metal} cast={false} />
      <Box {...pos([at - 0.035, at + 0.035], span)} y={[y[0], y[0] + 0.04]} material={m.metal} cast={false} />
    </>
  );
}

/** Round recessed downlights in a soffit at height `y`. */
function Downlights({ pts, y, m }: { pts: [number, number][]; y: number; m: Materials }) {
  return (
    <>
      {pts.map(([x, z], i) => (
        <mesh key={i} material={m.lamp} position={[x, y, z]}>
          <cylinderGeometry args={[0.07, 0.07, 0.02, 20]} />
        </mesh>
      ))}
    </>
  );
}

/* ── site layout (lime lines on soil) ───────────────────────────────── */

function SiteLines() {
  const heroRef = useHeroState();
  const scene = useSceneKey();
  const m = getMaterials(scene);
  const geometry = useMemo(() => {
    const pts: number[] = [];
    const y = 0.02;
    const rect = (x0: number, x1: number, z0: number, z1: number) =>
      pts.push(x0, y, z0, x1, y, z0, x1, y, z0, x1, y, z1, x1, y, z1, x0, y, z1, x0, y, z1, x0, y, z0);
    rect(-11.4, 11.4, -9.4, 10);
    rect(-9.6, -3.2, -6, 5.1);
    rect(-3.2, 0.6, -6, 2.4);
    rect(0.6, 8.6, -6, 3.0);
    for (const [x, z] of [...COLS_GF, ...PORCH_COLS]) {
      pts.push(x - 0.6, y, z, x + 0.6, y, z, x, y, z - 0.6, x, y, z + 0.6);
      rect(x - 0.55, x + 0.55, z - 0.55, z + 0.55);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  const ref = useRef<THREE.LineSegments>(null);
  useFrame(() => {
    const p = heroRef.current.p;
    const o = 0.9 * seg(p, 0.02, 0.07) * (1 - seg(p, 0.22, 0.32));
    getMaterials(scene).lime.opacity = o;
    if (ref.current) ref.current.visible = o > 0.01;
  });
  return <lineSegments ref={ref} geometry={geometry} material={m.lime} />;
}

/* ── surroundings: street, neighbours ───────────────────────────────── */

function Street({ m }: { m: Materials }) {
  return (
    <>
      <Box x={[-90, 90]} y={[-0.06, -0.004]} z={[-90, 90]} material={m.ground} cast={false} />
      <Box x={[-11.4, 11.4]} y={[-0.06, 0]} z={[-9.4, 10.05]} material={m.soil} cast={false} />
      <Box x={[-90, 90]} y={[-0.06, 0.15]} z={[10.05, 11.6]} material={m.kerb} cast={false} />
      <Box x={[-90, 90]} y={[-0.06, 0.003]} z={[11.6, 21]} material={m.asphalt} cast={false} />
      {Array.from({ length: 16 }, (_, i) => (
        <Box key={i} x={[-45 + i * 6, -43 + i * 6]} y={[0, 0.008]} z={[16.2, 16.32]} material={m.kerb} cast={false} />
      ))}
      {/* neighbouring houses, kept quiet */}
      {([[-38, 6.8], [37, 6.4]] as const).map(([x, h], i) => (
        <group key={i}>
          <Box x={[x - 6, x + 6]} y={[0, h]} z={[-6, 4]} material={m.greyPaint} />
          <Box x={[x - 6.4, x + 6.4]} y={[h, h + 0.3]} z={[-6.4, 4.6]} material={m.plaster} />
          <Box x={[x - 2, x + 0.5]} y={[4.6, 6.2]} z={[4, 4.05]} material={m.interior} cast={false} />
          <Box x={[x + 2, x + 4]} y={[1.4, 2.8]} z={[4, 4.05]} material={m.interior} cast={false} />
        </group>
      ))}
    </>
  );
}

/* ── the house ──────────────────────────────────────────────────────── */

export function House() {
  const heroRef = useHeroState();
  const scene = useSceneKey();
  const m = getMaterials(scene);
  const lights = useRef<(THREE.PointLight | null)[]>([]);
  const LIGHTS: { at: [number, number, number]; power: number; dist: number }[] = [
    { at: [-6.4, 2.9, 1.8], power: 16, dist: 11 },
    { at: [-1.3, 3.0, 4.0], power: 10, dist: 8 },
    { at: [5.4, 2.0, 5.0], power: 9, dist: 9 },
    { at: [4.6, 6.7, 3.6], power: 8, dist: 8 },
  ];

  useFrame(() => {
    const lit = seg(heroRef.current.p, 0.88, 1);
    const mat = getMaterials(scene);
    mat.interior.emissiveIntensity = lit * 1.15;
    mat.interior.color.setScalar(0.12 + 0.2 * (1 - lit));
    mat.lamp.emissiveIntensity = lit * 7;
    mat.wash.opacity = lit * 0.55;
    lights.current.forEach((l, i) => l && (l.intensity = lit * LIGHTS[i].power));
  });

  const fins = Array.from({ length: 8 }, (_, i) => -2.6 + i * 0.32);

  return (
    <group>
      <Static>
        <Street m={m} />
      </Static>
      <SiteLines />

      {/* 01 · Site & survey: pegs, total station, staff */}
      <SurveyKit m={m} plot={PLOT} />

      {/* 02 · Foundation: pits, reinforcement, footings, plinth */}
      <Excavation cols={ALL_GF} m={m} />
      <Rebar cols={ALL_GF} m={m} />
      {ALL_GF.map(([x, z], i) => (
        <Grow key={i} from={0.13 + i * 0.003} to={0.19 + i * 0.003} mode="rise" base={-0.2}>
          <Box x={[x - 0.55, x + 0.55]} y={[-0.2, 0.08]} z={[z - 0.55, z + 0.55]} material={m.concrete} />
        </Grow>
      ))}
      <Grow from={0.18} to={0.245} mode="rise">
        <Box x={[-9.6, -3.1]} y={[0, PL]} z={[-6.1, -1.45]} material={m.concrete} />
        <Box x={[-3.25, 0.65]} y={[0, PL]} z={[-6.1, 2.45]} material={m.concrete} />
        <Box x={[0.55, 8.7]} y={[0, PL]} z={[-6.1, 3.05]} material={m.concrete} />
      </Grow>

      {/* 03 · RCC frame */}
      {ALL_GF.map(([x, z], i) => (
        <Grow key={i} from={0.26 + i * 0.003} to={0.33 + i * 0.003} mode="rise">
          <Box x={[x - 0.15, x + 0.15]} y={[0, 3.75]} z={[z - 0.15, z + 0.15]} material={m.concrete} />
        </Grow>
      ))}
      <Grow from={0.335} to={0.37} mode="rise" base={3.5}>
        {BEAMS_GF.map((b, i) => (
          <Box key={i} x={b.x} y={[3.5, 3.75]} z={b.z} material={m.concrete} />
        ))}
      </Grow>
      <Grow from={0.34} to={0.4} mode="drop">
        {SLAB_1.map(([x, z], i) => (
          <Box key={i} x={x} y={[3.75, 4.0]} z={z} material={m.concrete} />
        ))}
      </Grow>
      {COLS_FF.map(([x, z], i) => (
        <Grow key={i} from={0.4 + i * 0.004} to={0.46 + i * 0.004} mode="rise" base={4.0}>
          <Box x={[x - 0.15, x + 0.15]} y={[4.0, 7.1]} z={[z - 0.15, z + 0.15]} material={m.concrete} />
        </Grow>
      ))}
      <Grow from={0.455} to={0.49} mode="rise" base={6.85}>
        {BEAMS_FF.map((b, i) => (
          <Box key={i} x={b.x} y={[6.85, 7.1]} z={b.z} material={m.concrete} />
        ))}
      </Grow>
      <Grow from={0.46} to={0.52} mode="drop">
        {SLAB_ROOF.map(([x, z], i) => (
          <Box key={i} x={x} y={ROOF} z={z} material={m.concrete} />
        ))}
      </Grow>

      {/* 04 · Brickwork */}
      <Grow from={0.52} to={0.62} mode="rise" base={PL}>
        <WallShell walls={WALLS_GF} d0={0} d1={T} material={m.brick} />
      </Grow>
      <Grow from={0.58} to={0.68} mode="rise" base={4.0}>
        <WallShell walls={WALLS_FF} d0={0} d1={T} material={m.brick} />
      </Grow>
      {COLS_CABIN.map(([x, z], i) => (
        <Grow key={i} from={0.6 + i * 0.004} to={0.64 + i * 0.004} mode="rise" base={7.4}>
          <Box x={[x - 0.15, x + 0.15]} y={CABIN} z={[z - 0.15, z + 0.15]} material={m.concrete} />
        </Grow>
      ))}
      <Grow from={0.63} to={0.7} mode="rise" base={7.4}>
        <WallShell walls={WALLS_CABIN} d0={0} d1={T} material={m.brick} />
      </Grow>
      <Grow from={0.68} to={0.72} mode="drop">
        <Box x={[-3.15, 0.55]} y={[10.0, 10.25]} z={[-5.75, -1.25]} material={m.concrete} />
      </Grow>

      {/* Openings */}
      <Grow from={0.64} to={0.7} mode="rise" base={PL}>
        <Fittings walls={WALLS_GF} m={m} />
      </Grow>
      <Grow from={0.66} to={0.715} mode="rise" base={4.0}>
        <Fittings walls={[...WALLS_FF, ...WALLS_CABIN]} m={m} />
      </Grow>

      {/* 05 · Plaster, bottom-up */}
      <Grow from={0.72} to={0.78} mode="rise" base={0}>
        <WallShell walls={WALLS_GF} d0={-0.025} d1={0} material={m.plaster} />
        <WallShell walls={WALLS_GF} d0={T} d1={T + 0.02} material={m.interiorSkin} />
        <Box x={[-9.63, -3.07]} y={[0, 0.72]} z={[-6.13, -1.42]} material={m.granite} />
        <Box x={[-3.28, 0.68]} y={[0, 0.72]} z={[-6.13, 2.42]} material={m.granite} />
        <Box x={[0.52, 8.73]} y={[0, 0.72]} z={[-6.13, 3.08]} material={m.granite} />
      </Grow>
      <Grow from={0.75} to={0.81} mode="rise" base={3.3}>
        <WallShell walls={WALLS_FF} d0={-0.025} d1={0} material={m.plaster} />
        <WallShell walls={WALLS_FF} d0={T} d1={T + 0.02} material={m.interiorSkin} />
        <WallShell walls={WALLS_CABIN} d0={-0.025} d1={0} material={m.greyPaint} />
        <Box x={[-3.18, 0.58]} y={[10.0, 10.3]} z={[-5.78, -1.22]} material={m.greyPaint} />
        {/* porch: deep fascia + upstand, timber soffit */}
        <Box x={[-9.66, -3.2]} y={[3.3, 4.2]} z={[4.85, 5.16]} material={m.plasterBright} />
        <Box x={[-9.66, -9.35]} y={[3.3, 4.2]} z={[-1.5, 4.85]} material={m.plasterBright} />
        <Box x={[-3.5, -3.2]} y={[3.3, 4.2]} z={[3.6, 4.85]} material={m.plasterBright} />
        <Box x={[-9.35, -3.5]} y={[3.26, 3.3]} z={[-1.5, 4.85]} material={m.boards} cast={false} />
        {/* centre canopy */}
        <Box x={[-3.2, 0.6]} y={[3.75, 4.0]} z={[3.6, 3.64]} material={m.plasterBright} />
        {/* living wing: stone band under the balcony, slab edges */}
        <Box x={[0.6, 8.66]} y={[3.55, 4.05]} z={[3.85, 3.96]} material={m.slab} />
        <Box x={[8.6, 8.66]} y={[3.55, 4.05]} z={[3.0, 3.85]} material={m.slab} />
        {/* roofs: fascias, parapets, soffits */}
        <Box x={[0.6, 8.96]} y={[7.1, 7.85]} z={[4.35, 4.46]} material={m.plasterBright} />
        <Box x={[8.9, 8.96]} y={[7.1, 7.85]} z={[-6.36, 4.35]} material={m.plasterBright} />
        <Box x={[0.6, 8.96]} y={[7.1, 7.85]} z={[-6.36, -6.3]} material={m.plasterBright} />
        <Box x={[0.6, 8.9]} y={[7.04, 7.1]} z={[2.4, 4.35]} material={m.boards} cast={false} />
        <Box x={[-3.2, 0.6]} y={[7.1, 7.7]} z={[3.9, 3.96]} material={m.plasterBright} />
        <Box x={[-3.26, -3.2]} y={[7.1, 7.7]} z={[0.6, 3.96]} material={m.plasterBright} />
        <Box x={[-3.2, 0.6]} y={[7.1, 7.7]} z={[-6.16, -6.1]} material={m.plasterBright} />
        <Box x={[-9.66, -3.2]} y={[7.1, 7.42]} z={[0.6, 0.66]} material={m.plasterBright} />
        <Box x={[-9.66, -9.6]} y={[7.1, 7.42]} z={[-6.16, 0.66]} material={m.plasterBright} />
        <Box x={[-9.6, -3.2]} y={[7.05, 7.1]} z={[-0.5, 0.6]} material={m.boards} cast={false} />
      </Grow>

      {/* Porch columns in grey stone */}
      <Grow from={0.76} to={0.82} mode="rise">
        {PORCH_COLS.map(([x, z], i) => (
          <Box key={i} x={[x - 0.21, x + 0.21]} y={[0, 3.3]} z={[z - 0.21, z + 0.21]} material={m.slab} />
        ))}
      </Grow>

      {/* Cladding: terrace stone wall, living-room stone frame */}
      <Grow from={0.78} to={0.85} mode="rise" base={0}>
        <WallShell walls={[W.ffLeftFront]} d0={-0.09} d1={-0.025} material={m.stone} />
        <WallShell walls={[W.living]} d0={-0.07} d1={-0.025} material={m.slab} />
        <Surround w={W.living} a={[3.2, 7.6]} y={[PL, 3.5]} out={0.45} t={0.28} material={m.slab} />
      </Grow>

      {/* Timber: fins over the entrance, backdrop, canopy box */}
      <Grow from={0.8} to={0.86} mode="rise" base={3.3}>
        <WallShell walls={[clip(W.ffCentreFront, [-2.9, -0.1])]} d0={-0.06} d1={-0.025} material={m.boards} />
        <Box x={[-2.95, 0.3]} y={[3.3, 3.75]} z={[2.4, 3.98]} material={m.boards} />
      </Grow>
      {fins.map((x, i) => (
        <Grow key={i} from={0.82 + i * 0.004} to={0.86 + i * 0.004} mode="rise" base={3.75}>
          <Box x={[x, x + 0.1]} y={[3.75, 7.55]} z={[3.7, 4.02]} material={m.wood} />
        </Grow>
      ))}

      {/* Railings */}
      <Grow from={0.82} to={0.88} mode="rise" base={4.0}>
        <Rail axis="x" at={5.0} span={[-9.55, -3.2]} y={[4.2, 5.2]} m={m} />
        <Rail axis="z" at={-9.5} span={[-0.5, 5.0]} y={[4.2, 5.2]} m={m} />
        <Rail axis="x" at={3.86} span={[0.65, 8.55]} y={[4.05, 5.1]} m={m} />
        <Rail axis="z" at={8.55} span={[2.4, 3.86]} y={[4.05, 5.1]} m={m} />
      </Grow>

      {/* Entrance landing + steps */}
      <Grow from={0.8} to={0.85} mode="rise">
        <Box x={[-3.2, 0.6]} y={[0, PL]} z={[2.4, 3.6]} material={m.slab} />
        {[0.6, 0.45, 0.3].map((top, i) => (
          <group key={i}>
            <Box x={[-3.4, 0.8]} y={[0, top]} z={[3.6 + i * 0.36, 3.96 + i * 0.36]} material={m.slab} />
            <Box x={[-3.3, 0.7]} y={[top - 0.04, top - 0.02]} z={[3.96 + i * 0.36, 3.97 + i * 0.36]} material={m.lamp} cast={false} />
          </group>
        ))}
      </Grow>

      {/* Planter under the living-room glazing */}
      <Grow from={0.83} to={0.88} mode="rise">
        <Box x={[3.0, 7.9]} y={[0, 1.0]} z={[3.5, 4.5]} material={m.plasterBright} />
        <Box x={[3.1, 7.8]} y={[0.98, 1.0]} z={[3.6, 4.4]} material={m.planterSoil} cast={false} />
      </Grow>

      {/* Landscape: driveway, forecourt, lawns, hedges, front wall */}
      <Grow from={0.84} to={0.9} mode="spread" origin={[-6.4, 0, 6]}>
        <Box x={[-9.9, -2.9]} y={[0, 0.15]} z={[-1.5, 10.05]} material={m.paver} cast={false} />
        <Box x={[-2.9, 0.8]} y={[0, 0.15]} z={[4.68, 6.2]} material={m.paver} cast={false} />
      </Grow>
      <Grow from={0.85} to={0.92} mode="spread" origin={[5, 0, 7]}>
        <Box x={[-2.9, 10.6]} y={[0, 0.05]} z={[6.2, 9.8]} material={m.lawn} cast={false} />
        <Box x={[0.8, 10.6]} y={[0, 0.05]} z={[3.0, 6.2]} material={m.lawn} cast={false} />
        <Box x={[8.6, 10.6]} y={[0, 0.05]} z={[-8.6, 3.0]} material={m.lawn} cast={false} />
        <Box x={[-10.6, 10.6]} y={[0, 0.05]} z={[-8.6, -6.0]} material={m.lawn} cast={false} />
        <Box x={[-10.6, -9.9]} y={[0, 0.05]} z={[-6.0, 9.8]} material={m.lawn} cast={false} />
      </Grow>
      <Grow from={0.86} to={0.92} mode="rise">
        <Hedge x={[-11.4, -10.6]} z={[-9.4, 3.0]} />
        <Hedge x={[10.6, 11.4]} z={[-9.4, 3.0]} />
        <Box x={[-11.4, -11.15]} y={[0, 0.7]} z={[3.0, 9.8]} material={m.stone} />
        <Box x={[11.15, 11.4]} y={[0, 0.7]} z={[3.0, 9.8]} material={m.stone} />
        <Box x={[-11.44, -11.11]} y={[0.7, 0.76]} z={[3.0, 9.8]} material={m.dark} />
        <Box x={[11.11, 11.44]} y={[0.7, 0.76]} z={[3.0, 9.8]} material={m.dark} />
        <Hedge x={[-10.6, 10.6]} z={[-9.4, -8.6]} />
        <Box x={[-11.4, -10.25]} y={[0, 0.7]} z={[9.8, 10.05]} material={m.stone} />
        <Box x={[-2.55, 11.4]} y={[0, 0.7]} z={[9.8, 10.05]} material={m.stone} />
        <Box x={[-11.4, -10.25]} y={[0.7, 0.76]} z={[9.76, 10.09]} material={m.dark} />
        <Box x={[-2.55, 11.4]} y={[0.7, 0.76]} z={[9.76, 10.09]} material={m.dark} />
        {[[-10.25, -9.85], [-2.95, -2.55]].map(([x0, x1], i) => (
          <group key={i}>
            <Box x={[x0, x1]} y={[0, 1.3]} z={[9.7, 10.15]} material={m.slab} />
            <Box x={[x0 + 0.05, x1 - 0.05]} y={[1.3, 1.38]} z={[9.75, 10.1]} material={m.lamp} cast={false} />
          </group>
        ))}
      </Grow>

      {/* Planting */}
      <Planted from={0.88} at={[0, -8]}>
        <Palm at={[-9.9, -7.9]} h={8.6} lean={-0.05} seed={3} />
        <Palm at={[-7.2, -8.3]} h={7.0} lean={0.06} turn={1} seed={5} />
        <Palm at={[9.8, -8.0]} h={9.4} lean={0.05} turn={2} seed={7} />
      </Planted>
      <Planted from={0.89} at={[5, 4]}>
        {[3.4, 4.3, 5.2, 6.1, 7.0].map((x, i) => (
          <Grass key={i} at={[x + 0.1, 4.0]} y={0.98} h={0.75} spread={0.32} seed={10 + i} upright={0.55} />
        ))}
        <Potted at={[-3.0, 3.15]} y={PL} seed={21} />
        <Potted at={[0.4, 3.15]} y={PL} seed={22} />
        <Potted at={[-9.0, 4.5]} y={4.2} seed={23} h={0.7} />
        <Potted at={[-4.0, 4.5]} y={4.2} seed={24} h={0.7} />
        <Potted at={[1.3, 3.5]} y={4.0} seed={25} h={0.7} />
      </Planted>
      <Planted from={0.9} at={[5, 8]}>
        {Array.from({ length: 9 }, (_, i) => {
          const x = -1.9 + i * 1.45;
          return i % 2 ? (
            <Shrub key={i} at={[x, 9.25]} r={0.36} seed={30 + i} />
          ) : (
            <Grass key={i} at={[x, 9.25]} h={0.85} spread={0.3} seed={40 + i} />
          );
        })}
        {[[9.7, 5.5], [9.7, 2.0], [9.7, -1.5], [9.7, -5.0]].map(([x, z], i) => (
          <Grass key={i} at={[x, z]} h={1.0} spread={0.35} seed={50 + i} />
        ))}
        {[[1.4, 5.0], [2.3, 5.4], [8.4, 5.1]].map(([x, z], i) => (
          <Shrub key={i} at={[x, z]} r={0.33} seed={60 + i} />
        ))}
        <Grass at={[-10.25, 8.8]} h={0.9} seed={70} />
        <Grass at={[-10.25, 3.0]} h={0.9} seed={71} />
      </Planted>

      {/* The car, arriving at handover */}
      <Car at={[-7.6, 2.0]} from={0.92} to={0.985} />

      {/* Lighting: sconces, washes, downlights, bollards */}
      <Grow from={0.86} to={0.9} mode="pop" origin={[0, 3, 3]}>
        <Sconce w={W.entrance} a={-2.98} y={2.5} />
        <Sconce w={W.entrance} a={0.32} y={2.5} />
        <Sconce w={W.living} a={1.9} y={2.4} />
        <Sconce w={W.porchSide} a={-0.8} y={2.4} />
        <Sconce w={W.porchBack} a={-6.0} y={2.3} />
        <Sconce w={W.porchBack} a={-3.6} y={2.3} />
        <Sconce w={W.ffRightFront} a={1.1} y={5.9} />
        <Sconce w={W.ffRightFront} a={7.7} y={5.9} />
        {[-8.4, -4.95].map((a, i) => (
          <Wash key={i} at={[a, 4.25, -0.62]} rotY={0} w={1.1} h={2.4} up />
        ))}
        {[-8, -4, 0].map((z, i) => (
          <Wash key={i} at={[10.58, 0.1, z]} rotY={-Math.PI / 2} w={1.2} h={1.8} up />
        ))}
        {[-8, -4, 0].map((z, i) => (
          <Wash key={i} at={[-10.58, 0.1, z]} rotY={Math.PI / 2} w={1.2} h={1.8} up />
        ))}
        <Downlights m={m} y={3.25} pts={[[-8.2, 0], [-8.2, 3.2], [-6.4, 0], [-6.4, 3.2], [-4.6, 0], [-4.6, 3.2]]} />
        <Downlights m={m} y={3.29} pts={[[-2.2, 3.2], [-0.4, 3.2]]} />
        <Downlights m={m} y={7.03} pts={[1.6, 2.9, 4.2, 5.5, 6.8, 8.1].map((x) => [x, 3.6] as [number, number])} />
        <Downlights m={m} y={7.04} pts={[[-8.4, 0], [-6.4, 0], [-4.4, 0]]} />
        {[[-2.7, 6.9], [-2.7, 8.6], [2.0, 9.3], [6.0, 9.3], [10.0, 9.3]].map((p, i) => (
          <Bollard key={i} at={p as [number, number]} />
        ))}
      </Grow>
      {LIGHTS.map((l, i) => (
        <pointLight
          key={i}
          ref={(el) => {
            lights.current[i] = el;
          }}
          position={l.at}
          color="#ffc890"
          intensity={0}
          distance={l.dist}
          decay={2}
        />
      ))}
    </group>
  );
}
