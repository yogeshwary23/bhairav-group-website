"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ANIMATED, easeOut, seg, Static, useHeroState, useSceneKey } from "./core";
import { getMaterials } from "./materials";

/*
 * A generic premium SUV (≈ 4.9 × 1.9 × 1.7 m), unbranded. Modelled along +x
 * (rear at 0, nose at 4.9), then turned so the nose faces the road (+z).
 */

const L = 4.9;
const BODY_W = 1.72;
const GLASS_W = 1.5;
const WHEEL_R = 0.39;
const AXLES = [1.0, 3.9];
const TRACK = 0.8;

let geo: ReturnType<typeof buildGeometry> | null = null;
const getGeometry = () => (geo ??= buildGeometry());

function extrude(shape: THREE.Shape, depth: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.8,
    bevelSegments: 5,
    curveSegments: 24,
  });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}

function buildGeometry() {
  const body = new THREE.Shape();
  body.moveTo(0.1, 0.42);
  body.lineTo(0.54, 0.42);
  body.absarc(AXLES[0], 0.42, 0.46, Math.PI, 0, true);
  body.lineTo(AXLES[1] - 0.46, 0.42);
  body.absarc(AXLES[1], 0.42, 0.46, Math.PI, 0, true);
  body.lineTo(4.78, 0.44);
  body.quadraticCurveTo(4.9, 0.52, 4.9, 0.76);
  body.lineTo(4.86, 0.96);
  body.quadraticCurveTo(4.8, 1.06, 4.45, 1.08);
  body.lineTo(3.3, 1.17);
  body.lineTo(0.35, 1.19);
  body.quadraticCurveTo(0.07, 1.19, 0.05, 1.0);
  body.lineTo(0.03, 0.6);
  body.quadraticCurveTo(0.03, 0.44, 0.1, 0.42);

  const glass = new THREE.Shape();
  glass.moveTo(3.32, 1.12);
  glass.lineTo(2.42, 1.6);
  glass.lineTo(0.86, 1.64);
  glass.quadraticCurveTo(0.36, 1.62, 0.22, 1.3);
  glass.lineTo(0.24, 1.12);
  glass.lineTo(3.32, 1.12);

  const roof = new THREE.Shape();
  roof.moveTo(2.36, 1.6);
  roof.lineTo(0.9, 1.635);
  roof.lineTo(0.92, 1.69);
  roof.lineTo(2.3, 1.66);
  roof.lineTo(2.36, 1.6);

  const tyre = new THREE.CylinderGeometry(WHEEL_R, WHEEL_R, 0.27, 40, 1);
  tyre.rotateX(Math.PI / 2);
  const rim = new THREE.CylinderGeometry(0.27, 0.27, 0.03, 40);
  rim.rotateX(Math.PI / 2);
  const hub = new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16);
  hub.rotateX(Math.PI / 2);

  return {
    body: extrude(body, BODY_W, 0.09),
    glass: extrude(glass, GLASS_W, 0.05),
    roof: extrude(roof, GLASS_W - 0.1, 0.04),
    tyre,
    rim,
    hub,
    spoke: new THREE.BoxGeometry(0.05, 0.23, 0.025),
    box: new THREE.BoxGeometry(1, 1, 1),
  };
}

/** Unit box scaled into the range [x0,x1]×[y0,y1]×[z0,z1] (car-local). */
function Part({ x, y, z, material }: { x: [number, number]; y: [number, number]; z: [number, number]; material: THREE.Material }) {
  const g = getGeometry();
  return (
    <mesh
      geometry={g.box}
      material={material}
      position={[(x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2]}
      scale={[x[1] - x[0], y[1] - y[0], z[1] - z[0]]}
      castShadow
    />
  );
}

function Wheel({ x, side }: { x: number; side: 1 | -1 }) {
  const g = getGeometry();
  const m = getMaterials(useSceneKey());
  const face = side * (TRACK + 0.135);
  return (
    <group position={[x, WHEEL_R, 0]}>
      <mesh geometry={g.tyre} material={m.tyre} position={[0, 0, side * TRACK]} castShadow />
      <mesh geometry={g.rim} material={m.rim} position={[0, 0, face]} />
      <mesh geometry={g.hub} material={m.chrome} position={[0, 0, face + side * 0.02]} />
      {Array.from({ length: 5 }, (_, i) => (
        <mesh
          key={i}
          geometry={g.spoke}
          material={m.chrome}
          position={[Math.sin((i / 5) * Math.PI * 2) * 0.13, Math.cos((i / 5) * Math.PI * 2) * 0.13, face + side * 0.018]}
          rotation={[0, 0, -(i / 5) * Math.PI * 2]}
        />
      ))}
    </group>
  );
}

/** Parked at `at` (x, z of the car's centre), nose to the road; drives in during [from, to]. */
export function Car({ at, from, to }: { at: [number, number]; from: number; to: number }) {
  const heroRef = useHeroState();
  const m = getMaterials(useSceneKey());
  const g = getGeometry();
  const outer = useRef<THREE.Group>(null);

  useFrame(() => {
    const el = outer.current;
    if (!el) return;
    const t = seg(heroRef.current.p, from, to);
    el.visible = t > 0.001;
    el.position.z = at[1] + (1 - easeOut(t)) * 14;
  });

  return (
    <group ref={outer} position={[at[0], 0.15, at[1]]} userData={ANIMATED}>
      <group rotation-y={-Math.PI / 2} position={[0, 0, -L / 2]}>
        <Static>
        <mesh geometry={g.body} material={m.paint} castShadow receiveShadow />
        <mesh geometry={g.glass} material={m.carGlass} castShadow />
        <mesh geometry={g.roof} material={m.paint} castShadow />
        {/* pillars, rails, mirrors */}
        <Part x={[1.74, 1.86]} y={[1.14, 1.63]} z={[-0.79, 0.79]} material={m.paint} />
        <Part x={[0.95, 2.4]} y={[1.69, 1.72]} z={[0.55, 0.6]} material={m.chrome} />
        <Part x={[0.95, 2.4]} y={[1.69, 1.72]} z={[-0.6, -0.55]} material={m.chrome} />
        <Part x={[3.02, 3.22]} y={[1.14, 1.26]} z={[0.88, 1.04]} material={m.paint} />
        <Part x={[3.02, 3.22]} y={[1.14, 1.26]} z={[-1.04, -0.88]} material={m.paint} />
        {/* front: grille, LED lamps, plate */}
        <Part x={[4.88, 4.96]} y={[0.52, 0.86]} z={[-0.46, 0.46]} material={m.metal} />
        <Part x={[4.86, 4.95]} y={[0.88, 0.93]} z={[0.42, 0.86]} material={m.headlamp} />
        <Part x={[4.86, 4.95]} y={[0.88, 0.93]} z={[-0.86, -0.42]} material={m.headlamp} />
        <Part x={[4.93, 4.97]} y={[0.38, 0.5]} z={[-0.26, 0.26]} material={m.chrome} />
        {/* rear: light bar */}
        <Part x={[-0.02, 0.06]} y={[0.98, 1.04]} z={[-0.88, 0.88]} material={m.taillamp} />
        {/* wheel-arch shadows */}
        <Part x={[0.6, 1.4]} y={[0.18, 0.62]} z={[-0.72, 0.72]} material={m.tyre} />
        <Part x={[3.5, 4.3]} y={[0.18, 0.62]} z={[-0.72, 0.72]} material={m.tyre} />
        {AXLES.map((x) => (
          <group key={x}>
            <Wheel x={x} side={1} />
            <Wheel x={x} side={-1} />
          </group>
        ))}
        </Static>
      </group>
    </group>
  );
}
