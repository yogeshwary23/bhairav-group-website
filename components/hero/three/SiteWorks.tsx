"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildStages } from "@/lib/content";
import { Box, Phase, seg, useHeroState, useSceneKey, type Range } from "./core";
import { getMaterials, type Materials } from "./materials";

/*
 * Temporary works for the construction journey — everything that exists on
 * site only for a while: the survey kit and boundary pegs (stage 01), the
 * excavated footing pits and spoil (stage 02), and the column reinforcement
 * (stages 02–03). Beams are permanent and belong to the RCC frame (stage 03).
 */

type Col = [number, number];

/* ── stage 01 · survey ─────────────────────────────────────────────── */

/** Total station on a tripod, aimed across the plot. */
function TotalStation({ at, m, turn = 0 }: { at: [number, number]; m: Materials; turn?: number }) {
  const legs = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];
  return (
    <group position={[at[0], 0, at[1]]} rotation-y={turn} scale={1.3}>
      {legs.map((a, i) => (
        <mesh key={i} material={m.alloy} castShadow position={[Math.sin(a) * 0.32, 0.72, Math.cos(a) * 0.32]} rotation={[-Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42]}>
          <cylinderGeometry args={[0.022, 0.03, 1.56, 6]} />
        </mesh>
      ))}
      <mesh material={m.surveyDark} castShadow position={[0, 1.45, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.06, 12]} />
      </mesh>
      <Box x={[-0.13, 0.13]} y={[1.48, 1.82]} z={[-0.1, 0.1]} material={m.surveyYellow} />
      <Box x={[-0.09, 0.09]} y={[1.82, 1.9]} z={[-0.08, 0.08]} material={m.surveyDark} />
      <mesh material={m.surveyDark} castShadow position={[0, 1.7, 0.16]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.055, 0.055, 0.14, 12]} />
      </mesh>
    </group>
  );
}

/** Levelling staff: banded red and white. */
function Staff({ at, m }: { at: [number, number]; m: Materials }) {
  return (
    <group position={[at[0], 0, at[1]]}>
      {Array.from({ length: 8 }, (_, i) => (
        <Box key={i} x={[-0.04, 0.04]} y={[i * 0.3, (i + 1) * 0.3]} z={[-0.02, 0.02]} material={i % 2 ? m.pegWhite : m.pegRed} />
      ))}
    </group>
  );
}

function Peg({ at, m }: { at: [number, number]; m: Materials }) {
  const [x, z] = at;
  return (
    <group>
      <Box x={[x - 0.05, x + 0.05]} y={[0, 0.55]} z={[z - 0.05, z + 0.05]} material={m.pegWhite} />
      <Box x={[x - 0.055, x + 0.055]} y={[0.55, 0.7]} z={[z - 0.055, z + 0.055]} material={m.pegRed} />
    </group>
  );
}

export function SurveyKit({ m, plot }: { m: Materials; plot: { x: Range; z: Range } }) {
  const [x0, x1] = plot.x;
  const [z0, z1] = plot.z;
  const mx = (x0 + x1) / 2;
  const mz = (z0 + z1) / 2;
  const pegs: [number, number][] = [
    [x0, z0], [x1, z0], [x0, z1], [x1, z1],
    [mx, z0], [mx, z1], [x0, mz], [x1, mz],
  ];
  return (
    <Phase from={0.012} to={0.2} fade={0.03}>
      {pegs.map((p, i) => (
        <Peg key={i} at={p} m={m} />
      ))}
      <TotalStation at={[5.6, 7.2]} m={m} turn={-2.4} />
      <Staff at={[-8.2, -4.4]} m={m} />
    </Phase>
  );
}

/* ── stage 02 · excavation ─────────────────────────────────────────── */

/** Footing pits: dark excavated squares ringed by low spoil banks. */
export function Excavation({ cols, m }: { cols: Col[]; m: Materials }) {
  return (
    <Phase from={0.1} to={0.3} fade={0.03} mode="spread" origin={[0, 0, 0]}>
      {cols.map(([x, z], i) => (
        <group key={i}>
          <Box x={[x - 0.75, x + 0.75]} y={[0.001, 0.012]} z={[z - 0.75, z + 0.75]} material={m.pit} cast={false} />
          <Box x={[x - 0.95, x + 0.95]} y={[0, 0.16]} z={[z + 0.75, z + 0.98]} material={m.spoil} />
          <Box x={[x + 0.75, x + 0.98]} y={[0, 0.12]} z={[z - 0.75, z + 0.75]} material={m.spoil} />
        </group>
      ))}
    </Phase>
  );
}

/* ── stages 02–03 · reinforcement ──────────────────────────────────── */

/**
 * Column cages — four vertical bars and three ties per column, drawn as one
 * instanced mesh (a single draw call for every bar on site). They stand
 * proud of the footings and plinth, then disappear inside the cast columns.
 */
export function Rebar({ cols, m }: { cols: Col[]; m: Materials }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const parts = useMemo(() => {
    const list: { pos: [number, number, number]; scale: [number, number, number] }[] = [];
    const o = 0.09, bar = 0.028, y0 = -0.15, y1 = 1.55;
    for (const [x, z] of cols) {
      for (const [dx, dz] of [[-o, -o], [o, -o], [-o, o], [o, o]])
        list.push({ pos: [x + dx, (y0 + y1) / 2, z + dz], scale: [bar, y1 - y0, bar] });
      for (const y of [0.35, 0.85, 1.35]) {
        list.push({ pos: [x, y, z - o], scale: [2 * o + bar, 0.014, 0.014] });
        list.push({ pos: [x, y, z + o], scale: [2 * o + bar, 0.014, 0.014] });
        list.push({ pos: [x - o, y, z], scale: [0.014, 0.014, 2 * o + bar] });
        list.push({ pos: [x + o, y, z], scale: [0.014, 0.014, 2 * o + bar] });
      }
    }
    return list;
  }, [cols]);
  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const mat = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    parts.forEach((p, i) => {
      mat.compose(new THREE.Vector3(...p.pos), q, new THREE.Vector3(...p.scale));
      mesh.setMatrixAt(i, mat);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [parts]);

  return (
    <Phase from={0.115} to={0.36} fade={0.03} base={-0.15}>
      <instancedMesh ref={ref} args={[geometry, m.rebar, parts.length]} castShadow />
    </Phase>
  );
}

/* ── stage 03 · beams ──────────────────────────────────────────────── */

/**
 * Beams between neighbouring columns on the same grid line, so the frame
 * reads as columns + beams + slab rather than posts holding up plates.
 */
export function beamSpans(cols: Col[], maxSpan = 7): { x: Range; z: Range }[] {
  const spans: { x: Range; z: Range }[] = [];
  const w = 0.12;
  const byLine = (key: 0 | 1) => {
    const lines = new Map<number, number[]>();
    for (const c of cols) {
      const k = Math.round(c[key] * 100) / 100;
      lines.set(k, [...(lines.get(k) ?? []), c[1 - key]]);
    }
    return lines;
  };
  for (const [z, xs] of byLine(1)) {
    xs.sort((a, b) => a - b);
    for (let i = 0; i < xs.length - 1; i++) if (xs[i + 1] - xs[i] <= maxSpan) spans.push({ x: [xs[i], xs[i + 1]], z: [z - w, z + w] });
  }
  for (const [x, zs] of byLine(0)) {
    zs.sort((a, b) => a - b);
    for (let i = 0; i < zs.length - 1; i++) if (zs[i + 1] - zs[i] <= maxSpan) spans.push({ x: [x - w, x + w], z: [zs[i], zs[i + 1]] });
  }
  return spans;
}

/* ── stage highlight ───────────────────────────────────────────────── */

const ACCENT = new THREE.Color("#ca0edf");
const WHITE = new THREE.Color("#f1ece2");

/**
 * Weight (0–1) of stage i being "current" for build progress p: rises as
 * the stage starts building, holds while it is complete on screen, and fades
 * once the next stage begins.
 */
function stageWeight(p: number, i: number) {
  const from = i === 0 ? 0 : buildStages[i - 1].at;
  const at = buildStages[i].at;
  return seg(p, from, from + 0.015) * (1 - seg(p, at + 0.006, at + 0.04));
}

/**
 * Tints the components of the current stage with the brand accent — survey
 * lines and pegs, then pits and reinforcement, then the RCC frame, then the
 * brickwork. Finishes need no tint: the lights coming on mark that stage.
 * Build canvas only; materials are per-canvas so the hero is untouched.
 */
export function StageHighlights() {
  const heroRef = useHeroState();
  const scene = useSceneKey();

  useEffect(() => {
    const m = getMaterials(scene);
    const tinted = [m.concrete, m.brick, m.rebar, m.pit, m.spoil, m.pegWhite];
    tinted.forEach((mat) => mat.emissive.copy(ACCENT));
    return () =>
      tinted.forEach((mat) => {
        mat.emissive.setRGB(0, 0, 0);
        mat.emissiveIntensity = 1;
      });
  }, [scene]);

  useFrame(() => {
    const m = getMaterials(scene);
    const p = heroRef.current.p;
    const [w0, w1, w2, w3] = [0, 1, 2, 3].map((i) => stageWeight(p, i));
    m.lime.color.copy(WHITE).lerp(ACCENT, w0 * 0.75);
    m.pegWhite.emissiveIntensity = w0 * 0.35;
    m.rebar.emissiveIntensity = w1 * 0.45;
    m.pit.emissiveIntensity = w1 * 0.07;
    m.spoil.emissiveIntensity = w1 * 0.03;
    m.concrete.emissiveIntensity = Math.max(w1 * 0.015, w2 * 0.045);
    m.brick.emissiveIntensity = w3 * 0.035;
  });

  return null;
}
