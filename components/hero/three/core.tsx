"use client";

import { createContext, useContext, useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

import { easeOut, seg, type HeroState } from "./state";

// Re-exported so scene files keep importing everything from "./core".
export { clamp01, createHeroState, easeOut, seg, type HeroState } from "./state";

type HeroStateRef = RefObject<HeroState>;
const HeroStateContext = createContext<HeroStateRef | null>(null);
const SceneKeyContext = createContext("main");
export const HeroStateProvider = ({ state, scene, children }: { state: HeroStateRef; scene: string; children: ReactNode }) => (
  <SceneKeyContext.Provider value={scene}>
    <HeroStateContext.Provider value={state}>{children}</HeroStateContext.Provider>
  </SceneKeyContext.Provider>
);
/** Which canvas this component renders in — each canvas owns its materials. */
export const useSceneKey = () => useContext(SceneKeyContext);
/** The shared state ref — read `.current` inside useFrame, never during render. */
export function useHeroState() {
  const s = useContext(HeroStateContext);
  if (!s) throw new Error("useHeroState outside provider");
  return s;
}

export type Range = [number, number];

/**
 * Box defined by world-space ranges, with UVs in metres on every face so
 * tiled textures (brick, stone, pavers) keep their true scale.
 */
export function Box({
  x,
  y,
  z,
  material,
  cast = true,
  receive = true,
}: {
  x: Range;
  y: Range;
  z: Range;
  material: THREE.Material;
  cast?: boolean;
  receive?: boolean;
}) {
  const w = x[1] - x[0], h = y[1] - y[0], d = z[1] - z[0];
  const geometry = useMemo(() => worldBox(w, h, d), [w, h, d]);
  return (
    <mesh
      geometry={geometry}
      material={material}
      position={[(x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2]}
      castShadow={cast}
      receiveShadow={receive}
    />
  );
}

const boxCache = new Map<string, THREE.BoxGeometry>();
function worldBox(w: number, h: number, d: number) {
  const key = `${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}`;
  const hit = boxCache.get(key);
  if (hit) return hit;
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  // Face order: +x, -x, +y, -y, +z, -z — 4 vertices each.
  const dims: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++)
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, uv.getX(i) * dims[f][0], uv.getY(i) * dims[f][1]);
    }
  uv.needsUpdate = true;
  boxCache.set(key, g);
  return g;
}

type GrowMode = "rise" | "drop" | "pop" | "spread";

/**
 * Animates its children in during the scroll window [from, to]:
 *  - rise:   grows upward from `base` (walls, columns)
 *  - drop:   lowers into place from above (slabs)
 *  - pop:    scales up uniformly around `origin`
 *  - spread: grows across the ground plane around `origin` (lawn, paving)
 */
export function Grow({
  from,
  to,
  mode = "rise",
  base = 0,
  origin = [0, 0, 0],
  children,
}: {
  from: number;
  to: number;
  mode?: GrowMode;
  base?: number;
  origin?: [number, number, number];
  children: ReactNode;
}) {
  const heroRef = useHeroState();
  const outer = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  useStaticMerge(inner);
  const pivot: [number, number, number] = mode === "rise" ? [0, base, 0] : mode === "drop" ? [0, 0, 0] : origin;

  useFrame(() => {
    const g = outer.current;
    if (!g) return;
    const t = easeOut(seg(heroRef.current.p, from, to));
    g.visible = t > 0.002;
    if (!g.visible) return;
    if (mode === "rise") g.scale.set(1, t, 1);
    else if (mode === "pop") g.scale.setScalar(t);
    else if (mode === "spread") g.scale.set(t, 1, t);
    else g.position.y = (1 - t) * 4;
  });

  return (
    <group ref={outer} position={pivot} userData={ANIMATED}>
      <group ref={inner} position={[-pivot[0], -pivot[1], -pivot[2]]}>
        {children}
      </group>
    </group>
  );
}

/**
 * Temporary site works: visible only while `p` is inside [from, to]. They
 * grow in over `fade` (upward from `base`, or across the ground for
 * "spread") and shrink away again before `to` — survey kit, pits, rebar.
 */
export function Phase({
  from,
  to,
  fade = 0.03,
  mode = "rise",
  base = 0,
  origin = [0, 0, 0],
  children,
}: {
  from: number;
  to: number;
  fade?: number;
  mode?: "rise" | "spread";
  base?: number;
  origin?: [number, number, number];
  children: ReactNode;
}) {
  const heroRef = useHeroState();
  const outer = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  useStaticMerge(inner);
  const pivot: [number, number, number] = mode === "rise" ? [0, base, 0] : origin;

  useFrame(() => {
    const g = outer.current;
    if (!g) return;
    const p = heroRef.current.p;
    const t = easeOut(Math.min(seg(p, from, from + fade), 1 - seg(p, to - fade, to)));
    g.visible = t > 0.002;
    if (!g.visible) return;
    if (mode === "rise") g.scale.set(1, t, 1);
    else g.scale.set(t, 1, t);
  });

  return (
    <group ref={outer} position={pivot} userData={ANIMATED}>
      <group ref={inner} position={[-pivot[0], -pivot[1], -pivot[2]]}>
        {children}
      </group>
    </group>
  );
}

/* ── draw-call batching ────────────────────────────────────────────── */

/** userData marking a group that animates its own transform — never baked into a merge. */
export const ANIMATED = { animated: true } as const;

/**
 * Merges the static meshes under `root` into one mesh per material (and
 * shadow setting), cutting draw calls by an order of magnitude: the house is
 * ~950 small boxes, but only ~50 materials. Stops at nested animated groups
 * (their transforms change per frame) and skips transparent materials (they
 * need per-object depth sorting) and instanced meshes. Animation still works:
 * it happens on the parent group, and material-level effects (emissive
 * highlight, lamp glow) are shared. Returns an undo for unmount / StrictMode.
 */
export function mergeStatic(root: THREE.Object3D): () => void {
  type Bucket = { material: THREE.Material; cast: boolean; receive: boolean; geos: THREE.BufferGeometry[]; meshes: THREE.Mesh[] };
  const buckets = new Map<string, Bucket>();
  const rel = new THREE.Matrix4();

  const walk = (o: THREE.Object3D) => {
    for (const child of o.children) {
      if (child.userData.animated) continue;
      const m = child as THREE.Mesh;
      if (m.isMesh && !(m as THREE.InstancedMesh).isInstancedMesh && !Array.isArray(m.material) && !m.material.transparent) {
        const g = m.geometry;
        const key = [m.material.uuid, m.castShadow, m.receiveShadow, g.index ? 1 : 0, Object.keys(g.attributes).sort().join(",")].join("|");
        rel.identity();
        let p: THREE.Object3D | null = m;
        while (p && p !== root) {
          p.updateMatrix();
          rel.premultiply(p.matrix);
          p = p.parent;
        }
        const b = buckets.get(key) ?? { material: m.material, cast: m.castShadow, receive: m.receiveShadow, geos: [], meshes: [] };
        b.geos.push(g.clone().applyMatrix4(rel));
        b.meshes.push(m);
        buckets.set(key, b);
      }
      walk(child);
    }
  };
  walk(root);

  const added: THREE.Mesh[] = [];
  const removed: [THREE.Mesh, THREE.Object3D][] = [];
  for (const b of buckets.values()) {
    if (b.meshes.length < 2) {
      b.geos.forEach((g) => g.dispose());
      continue;
    }
    const merged = mergeGeometries(b.geos, false);
    b.geos.forEach((g) => g.dispose());
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, b.material);
    mesh.castShadow = b.cast;
    mesh.receiveShadow = b.receive;
    mesh.matrixAutoUpdate = false;
    root.add(mesh);
    added.push(mesh);
    for (const m of b.meshes) {
      removed.push([m, m.parent!]);
      m.removeFromParent();
    }
  }

  return () => {
    for (const m of added) {
      m.removeFromParent();
      m.geometry.dispose();
    }
    for (const [m, parent] of removed) parent.add(m);
  };
}

/** Batch a group's static content once its children have mounted. */
export function useStaticMerge(ref: RefObject<THREE.Object3D | null>) {
  useLayoutEffect(() => {
    const root = ref.current;
    return root ? mergeStatic(root) : undefined;
  }, [ref]);
}

/** A static group (street, neighbours): batched like Grow, never animated. */
export function Static({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useStaticMerge(ref);
  return <group ref={ref}>{children}</group>;
}
