"use client";

import type { ReactNode } from "react";
import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { Grow, useSceneKey } from "./core";
import { getMaterials } from "./materials";

/*
 * Planting and garden lighting. Deliberately restrained: clipped hedges,
 * ornamental grasses, a few clipped shrubs and three palms kept behind the
 * house, so the architecture stays the subject.
 */

function rng(seed: number) {
  let s = seed * 9301 + 49297;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

const cache = new Map<string, THREE.BufferGeometry>();
function cached(key: string, make: () => THREE.BufferGeometry) {
  let g = cache.get(key);
  if (!g) cache.set(key, (g = make()));
  return g;
}

/** Clump of individual tapered blades with a dark base and lighter tips. */
function grassGeometry(seed: number, blades: number, h: number, spread: number, upright: number, tone: [string, string]) {
  return cached(`grass|${seed}|${blades}|${h}|${spread}|${upright}|${tone}`, () => {
    const r = rng(seed);
    const pos: number[] = [];
    const col: number[] = [];
    const base = new THREE.Color(tone[1]), tip = new THREE.Color(tone[0]), c = new THREE.Color();
    for (let i = 0; i < blades; i++) {
      const a = r() * Math.PI * 2;
      const dx = Math.cos(a), dz = Math.sin(a);
      const off = Math.sqrt(r()) * spread;
      const bx = dx * off, bz = dz * off;
      const hh = h * (0.55 + r() * 0.45);
      const lean = (1 - upright) * (0.25 + r() * 0.6) * hh;
      const w = 0.018 + r() * 0.016;
      const px = -dz, pz = dx; // blade width direction
      const ring = [0, 0.45, 0.8, 1];
      const pts = ring.map((t) => {
        const ww = w * (1 - t * 0.95);
        const out = lean * t * t;
        return [
          [bx + dx * out - px * ww, hh * t, bz + dz * out - pz * ww],
          [bx + dx * out + px * ww, hh * t, bz + dz * out + pz * ww],
        ];
      });
      const shade = 0.75 + r() * 0.35;
      for (let k = 0; k < ring.length - 1; k++) {
        const [a0, a1] = pts[k], [b0, b1] = pts[k + 1];
        for (const [p, t] of [[a0, ring[k]], [a1, ring[k]], [b1, ring[k + 1]], [a0, ring[k]], [b1, ring[k + 1]], [b0, ring[k + 1]]] as const) {
          pos.push(...(p as number[]));
          c.copy(base).lerp(tip, t as number).multiplyScalar(shade);
          col.push(c.r, c.g, c.b);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  });
}

/** Clipped shrub: a tight, finely lumpy mass with leafy colour variation. */
function shrubGeometry(seed: number, tone: [string, string]) {
  return cached(`shrub|${seed}|${tone}`, () => {
    const r = rng(seed);
    let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, 5);
    g.deleteAttribute("normal");
    g.deleteAttribute("uv");
    g = mergeVertices(g);
    const p = g.attributes.position as THREE.BufferAttribute;
    const light = new THREE.Color(tone[0]), dark = new THREE.Color(tone[1]), c = new THREE.Color(), v = new THREE.Vector3();
    const k1 = 9 + r() * 6, k2 = 23 + r() * 9;
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      const n1 = Math.sin(v.x * k1 + v.y * 7.1) * Math.sin(v.z * k1 - v.y * 5.3);
      const n2 = Math.sin(v.x * k2 + v.z * 13.7) * Math.cos(v.y * k2 + v.x * 3.1);
      const d = 1 + n1 * 0.05 + n2 * 0.035;
      p.setXYZ(i, v.x * d, v.y * d, v.z * d);
      const h = Math.abs(Math.sin(v.x * 127.1 + v.y * 311.7 + v.z * 74.7) * 43758.5) % 1;
      c.copy(dark).lerp(light, THREE.MathUtils.clamp(0.3 + v.y * 0.35 + n2 * 0.5 + (h - 0.5) * 0.5, 0, 1));
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  });
}

/** One palm frond: a folded ribbon arching out and drooping under its own weight. */
function frondGeometry(variant: number) {
  return cached(`frond|${variant}`, () => {
    const len = 2.6 + variant * 0.25;
    const g = new THREE.PlaneGeometry(1.1, len, 2, 14);
    const p = g.attributes.position as THREE.BufferAttribute;
    const rise = 0.55 - variant * 0.25;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const t = p.getY(i) / len + 0.5; // 0 at the stem, 1 at the tip
      const along = t * len;
      const y = along * rise - 1.5 * t * t;
      const fold = Math.abs(x) * 0.35;
      p.setXYZ(i, along, y + fold, x * (1 - t * 0.6));
    }
    g.computeVertexNormals();
    return g;
  });
}

const GRASS: [string, string] = ["#a8b36a", "#2f3a1c"];
const SPIKE: [string, string] = ["#6f8c4a", "#1f2d15"];
const BOX: [string, string] = ["#6c8a45", "#1d2c14"];

export function Grass({ at, h = 0.7, spread = 0.25, seed = 1, y = 0, upright = 0.3, tone = GRASS }: { at: [number, number]; h?: number; spread?: number; seed?: number; y?: number; upright?: number; tone?: [string, string] }) {
  const m = getMaterials(useSceneKey());
  return <mesh geometry={grassGeometry(seed, 70, h, spread, upright, tone)} material={m.foliage} position={[at[0], y, at[1]]} castShadow receiveShadow />;
}

export function Shrub({ at, r = 0.4, seed = 1, y = 0 }: { at: [number, number]; r?: number; seed?: number; y?: number }) {
  const m = getMaterials(useSceneKey());
  return <mesh geometry={shrubGeometry(seed, BOX)} material={m.foliage} position={[at[0], y + r * 0.8, at[1]]} scale={[r, r * 0.85, r]} castShadow receiveShadow />;
}

/** Tall tapered planter with an upright spiky plant (snake-plant / dracaena character). */
export function Potted({ at, y = 0, seed = 1, h = 0.95 }: { at: [number, number]; y?: number; seed?: number; h?: number }) {
  const m = getMaterials(useSceneKey());
  return (
    <group position={[at[0], y, at[1]]}>
      <mesh material={m.pot} position={[0, h / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.2, h, 28]} />
      </mesh>
      <mesh material={m.planterSoil} position={[0, h - 0.02, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.02, 20]} />
      </mesh>
      <mesh geometry={grassGeometry(seed, 26, 1.0, 0.12, 0.85, SPIKE)} material={m.foliage} position={[0, h - 0.03, 0]} castShadow />
    </group>
  );
}

export function Palm({ at, h, lean = 0.06, turn = 0, seed = 1 }: { at: [number, number]; h: number; lean?: number; turn?: number; seed?: number }) {
  const m = getMaterials(useSceneKey());
  const r = rng(seed);
  const fronds = Array.from({ length: 15 }, (_, i) => ({ a: (i / 15) * Math.PI * 2 + r() * 0.3, v: i % 3, tilt: (r() - 0.5) * 0.3 }));
  return (
    <group position={[at[0], 0, at[1]]} rotation={[lean, turn, lean * 0.5]}>
      <mesh material={m.bark} position={[0, h / 2, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.2, h, 14, 1]} />
      </mesh>
      <group position={[0, h, 0]}>
        {fronds.map((f, i) => (
          <mesh key={i} geometry={frondGeometry(f.v)} material={m.frond} rotation={[f.tilt, f.a, 0]} castShadow />
        ))}
      </group>
    </group>
  );
}

/** Clipped hedge run (x/z ranges). */
export function Hedge({ x, z, h = 1.5 }: { x: [number, number]; z: [number, number]; h?: number }) {
  const m = getMaterials(useSceneKey());
  const w = x[1] - x[0], d = z[1] - z[0];
  return (
    <mesh material={m.hedge} position={[(x[0] + x[1]) / 2, h / 2, (z[0] + z[1]) / 2]} castShadow receiveShadow>
      <boxGeometry args={[w, h, d]} />
    </mesh>
  );
}

/**
 * Additive light cone painted on a surface — the wall-wash from a sconce or
 * a garden uplight. `rotY` turns the decal to face away from its surface.
 */
export function Wash({ at, rotY, w = 1, h = 1.6, up = false }: { at: [number, number, number]; rotY: number; w?: number; h?: number; up?: boolean }) {
  const m = getMaterials(useSceneKey());
  return (
    <group position={at} rotation-y={rotY}>
      {/* the texture is brightest at its top edge: put that edge on the lamp */}
      <mesh material={m.wash} position-y={up ? h / 2 : -h / 2} rotation-z={up ? Math.PI : 0} renderOrder={2}>
        <planeGeometry args={[w, h]} />
      </mesh>
    </group>
  );
}

/** Garden bollard with a lit head. */
export function Bollard({ at }: { at: [number, number] }) {
  const m = getMaterials(useSceneKey());
  return (
    <group position={[at[0], 0, at[1]]}>
      <mesh material={m.dark} position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 0.6, 16]} />
      </mesh>
      <mesh material={m.lamp} position={[0, 0.52, 0]}>
        <cylinderGeometry args={[0.065, 0.065, 0.08, 16]} />
      </mesh>
    </group>
  );
}

/** Scroll-in wrapper for planting. */
export function Planted({ from, at, children }: { from: number; at: [number, number]; children: ReactNode }) {
  return (
    <Grow from={from} to={from + 0.05} mode="pop" origin={[at[0], 0, at[1]]}>
      {children}
    </Grow>
  );
}
