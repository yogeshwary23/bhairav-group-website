"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Bloom, EffectComposer, N8AO, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { House } from "./House";
import { StageHighlights } from "./SiteWorks";
import { HeroStateProvider, seg, useHeroState, type HeroState } from "./core";
import { getQuality } from "@/lib/quality";

export type SceneMode = "hero" | "build";

type Key = { p: number; az: number; r: number; h: number; ty: number };

/* Hero: the finished villa at blue hour — a slow push from the street round to the porch side. */
const HERO_KEYS: Key[] = [
  { p: 0.0, az: 0.22, r: 42, h: 3.6, ty: 3.6 },
  { p: 0.55, az: 0.46, r: 39, h: 4.8, ty: 3.7 },
  { p: 1.0, az: 0.74, r: 37, h: 6.6, ty: 3.8 },
];

/*
 * Build: one continuous camera path, keyed to the five stages (see
 * buildStages[].at) so each stage settles on its own composition while the
 * moves between them stay connected:
 *   01 aerial over the pegged-out plot → 02 low over the footings and plinth
 *   → 03 side orbit through the frame → 04 front-left three-quarter on the
 *   walls → 05 front three-quarter at blue hour.
 */
const BUILD_KEYS: Key[] = [
  { p: 0.0, az: 0.5, r: 54, h: 40, ty: 0 },
  { p: 0.095, az: 0.62, r: 43, h: 31, ty: 0 },
  { p: 0.255, az: 0.92, r: 33, h: 15, ty: 0.6 },
  { p: 0.515, az: 1.22, r: 40, h: 12.5, ty: 3.4 },
  { p: 0.719, az: -0.32, r: 39, h: 9, ty: 3.6 },
  { p: 1.0, az: 0.42, r: 38, h: 6.5, ty: 3.8 },
];

function sample(keys: Key[], p: number) {
  let i = 0;
  while (i < keys.length - 2 && p > keys[i + 1].p) i++;
  const a = keys[i], b = keys[i + 1];
  const t = THREE.MathUtils.smoothstep(p, a.p, b.p);
  const l = (k: "az" | "r" | "h" | "ty") => a[k] + (b[k] - a[k]) * t;
  return { az: l("az"), r: l("r"), h: l("h"), ty: l("ty") };
}

/** 0 = daylight, 1 = blue hour. The hero is always at dusk; the build ends there. */
const duskOf = (mode: SceneMode, p: number) => (mode === "hero" ? 1 : seg(p, 0.84, 1));

function Rig({ mode, drift: allowDrift }: { mode: SceneMode; drift: boolean }) {
  const heroRef = useHeroState();
  const { camera, size } = useThree();
  const invalidate = useThree((s) => s.invalidate);
  const target = useRef(new THREE.Vector3());
  const drift = useRef({ amp: 0, phase: 0 });
  const portrait = size.width < size.height;

  // Hero composition: villa to the right of the headline (desktop) / above it (mobile).
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (mode === "hero") {
      if (portrait) cam.setViewOffset(size.width, size.height, 0, size.height * 0.22, size.width, size.height);
      else cam.setViewOffset(size.width, size.height, -size.width * 0.14, size.height * 0.02, size.width, size.height);
    } else {
      // Build: full-bleed stage — house right of the caption (desktop) / above it (mobile).
      if (portrait) cam.setViewOffset(size.width, size.height, 0, size.height * 0.1, size.width, size.height);
      else cam.setViewOffset(size.width, size.height, -size.width * 0.1, size.height * 0.03, size.width, size.height);
    }
    return () => cam.clearViewOffset();
  }, [camera, size, portrait, mode]);

  useFrame((_, rawDt) => {
    // Demand rendering: the first frame after a pause sees a huge delta — clamp
    // it so damping eases on from where it stopped instead of snapping.
    const dt = Math.min(rawDt, 1 / 30);
    const st = heroRef.current;
    st.p = THREE.MathUtils.damp(st.p, st.target, 3.2, dt);
    st.v = THREE.MathUtils.damp(st.v, st.vTarget, 3, dt);
    st.yaw = THREE.MathUtils.damp(st.yaw, st.yawTarget, 3.5, dt);
    const k = sample(mode === "hero" ? HERO_KEYS : BUILD_KEYS, mode === "hero" ? st.v : st.p);
    const d = drift.current;
    // Slow cinematic orbit once the hero has been left alone for a while.
    const idle = allowDrift && mode === "hero" && performance.now() - st.lastInput > 8000;
    d.amp = THREE.MathUtils.damp(d.amp, idle ? 0.3 : 0, 0.5, dt);
    d.phase += dt * 0.12;

    // Keep requesting frames only while something is still easing.
    const moving =
      Math.abs(st.p - st.target) > 2e-5 ||
      Math.abs(st.v - st.vTarget) > 2e-5 ||
      Math.abs(st.yaw - st.yawTarget) > 2e-5 ||
      d.amp > 0.002 ||
      idle;
    if (moving) invalidate();
    else {
      st.p = st.target;
      st.v = st.vTarget;
      st.yaw = st.yawTarget;
    }
    // Portrait pulls the camera back; for the build, narrow phones (aspect < ~0.6) a
    // little further, so the finished house fits the width. Tablets/desktop unchanged.
    const narrow = mode === "build" && portrait ? Math.min(1.3, Math.max(1, 0.6 / (size.width / size.height))) : 1;
    const r = k.r * (portrait ? (mode === "hero" ? 1.85 : 2) : 1) * narrow;
    const az = k.az + st.yaw + Math.sin(d.phase) * d.amp + st.px * 0.035;
    camera.position.set(Math.sin(az) * r + 0.5, k.h + st.py * 0.3 + (portrait && mode === "hero" ? 3 : 0), Math.cos(az) * r);
    target.current.set(0.5, k.ty, 0.5);
    camera.lookAt(target.current);
  });
  return null;
}

/** Gradient sky dome: daylight → blue hour with a warm band at the horizon. */
function Sky({ mode }: { mode: SceneMode }) {
  const heroRef = useHeroState();
  const { scene } = useThree();
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          dusk: { value: 0 },
          dayTop: { value: new THREE.Color("#7f9bbd") },
          dayHorizon: { value: new THREE.Color("#d9dde0") },
          duskTop: { value: new THREE.Color("#141b2b") },
          duskHorizon: { value: new THREE.Color("#5b6684") },
          glow: { value: new THREE.Color("#c99877") },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          uniform float dusk;
          uniform vec3 dayTop, dayHorizon, duskTop, duskHorizon, glow;
          varying vec3 vDir;
          void main() {
            float h = clamp(vDir.y, 0.0, 1.0);
            vec3 top = mix(dayTop, duskTop, dusk);
            vec3 hor = mix(dayHorizon, duskHorizon, dusk);
            vec3 c = mix(hor, top, pow(h, 0.55));
            c = mix(c, glow, dusk * 0.55 * exp(-h * 14.0) * smoothstep(-0.2, 0.6, -vDir.z));
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  const dome = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const sky = dome.current?.material as THREE.ShaderMaterial | undefined;
    if (!sky) return;
    const dusk = duskOf(mode, heroRef.current.p);
    sky.uniforms.dusk.value = dusk;
    const fog = scene.fog as THREE.Fog | null;
    if (fog) fog.color.copy(sky.uniforms.dayHorizon.value).lerp(sky.uniforms.duskHorizon.value, dusk).multiplyScalar(0.85);
  });

  return (
    <mesh ref={dome} material={material} scale={170} renderOrder={-1}>
      <sphereGeometry args={[1, 32, 16]} />
    </mesh>
  );
}

function Lights({ mode, shadow }: { mode: SceneMode; shadow: number }) {
  const heroRef = useHeroState();
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const colors = useMemo(() => ({ day: new THREE.Color("#ffe8cf"), dusk: new THREE.Color("#ffc6a0"), sky: new THREE.Color("#b8c8de"), skyDusk: new THREE.Color("#7486ad") }), []);

  useFrame(() => {
    const dusk = duskOf(mode, heroRef.current.p);
    if (sun.current) {
      sun.current.intensity = 2.9 - dusk * 2.25;
      sun.current.color.copy(colors.day).lerp(colors.dusk, dusk);
    }
    if (hemi.current) {
      hemi.current.intensity = 1.0 - dusk * 0.25;
      hemi.current.color.copy(colors.sky).lerp(colors.skyDusk, dusk);
    }
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={["#b8c8de", "#2f2a26", 1]} />
      <directionalLight
        ref={sun}
        position={[-16, 20, 14]}
        intensity={2.9}
        castShadow
        shadow-mapSize={[shadow, shadow]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.025}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
        shadow-camera-near={1}
        shadow-camera-far={70}
      />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={1.6} color="#f3c49a" position={[0, 2, 30]} scale={[60, 4, 1]} target={[0, 2, 0]} />
        <Lightformer form="rect" intensity={0.9} color="#8ea3c8" position={[0, 22, 0]} rotation-x={Math.PI / 2} scale={[60, 60, 1]} />
        <Lightformer form="rect" intensity={0.6} color="#ffffff" position={[-20, 6, -10]} scale={[10, 6, 1]} target={[0, 3, 0]} />
      </Environment>
    </>
  );
}

/** Lets DOM code (scroll, pointer) request a frame from the demand-driven canvas. */
function Kick({ active }: { active: boolean }) {
  const heroRef = useHeroState();
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const st = heroRef.current;
    st.kick = invalidate;
    return () => {
      st.kick = undefined;
    };
  }, [heroRef, invalidate]);
  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate]);
  return null;
}

/**
 * Shadows are expensive (every caster drawn again from the sun) and the sun
 * never moves — redraw the shadow map only when the building itself changes.
 * The finished hero house is shadowed once.
 */
function ShadowDriver() {
  const heroRef = useHeroState();
  const get = useThree((s) => s.get);
  const last = useRef(-1);
  useEffect(() => {
    const { gl } = get();
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
  }, [get]);
  useFrame(() => {
    const p = heroRef.current.p;
    if (Math.abs(p - last.current) > 1e-5) {
      last.current = p;
      get().gl.shadowMap.needsUpdate = true;
    }
  });
  return null;
}

/**
 * Compile every shader before the first visible frame — in parallel, off the
 * main thread where the browser supports it (KHR_parallel_shader_compile).
 * Parts that only appear later in the build are briefly made visible so they
 * are compiled now rather than mid-scroll, which is what used to freeze the
 * page. Then two hidden frames (the canvas is still transparent) build what
 * compileAsync cannot: the shadow-depth variants and the post-processing passes.
 */
function Warmup({ onDone }: { onDone: () => void }) {
  const get = useThree((s) => s.get);
  useEffect(() => {
    let alive = true;
    const { gl, scene, camera } = get();
    const hidden: THREE.Object3D[] = [];
    scene.traverse((o) => {
      if (!o.visible) {
        o.visible = true;
        hidden.push(o);
      }
    });
    // The scene is drawn into the post-processing chain's linear, un-tone-mapped
    // buffer, not the screen: compile against the same kind of target, or every
    // program is built a second time (synchronously) on the first real frame.
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
    const prev = gl.getRenderTarget();
    gl.setRenderTarget(rt);
    const compiling = gl.compileAsync(scene, camera);
    gl.setRenderTarget(prev);
    compiling
      .catch(() => undefined)
      .then(() => {
        if (!alive) return;
        // Everything visible, shadows on: links any remaining variants (shadow depth, instancing).
        gl.setRenderTarget(rt);
        gl.shadowMap.needsUpdate = true;
        gl.render(scene, camera);
        gl.setRenderTarget(prev);
      })
      .finally(() => {
        hidden.forEach((o) => (o.visible = false));
        rt.dispose();
        if (!alive) return;
        // One normal frame through the composer compiles its passes too.
        get().gl.shadowMap.needsUpdate = true;
        get().advance(performance.now());
        onDone();
      });
    return () => {
      alive = false;
    };
  }, [get, onDone]);
  return null;
}

/** Watches sustained frame times and asks for lower quality if the device is struggling. */
function Adaptive({ onSlow }: { onSlow: () => void }) {
  const acc = useRef({ n: 0, sum: 0 });
  useFrame((_, dt) => {
    const a = acc.current;
    if (dt > 0.1) {
      // A pause between demand frames, not a slow frame.
      a.n = a.sum = 0;
      return;
    }
    a.n++;
    a.sum += dt;
    if (a.n >= 90) {
      if (a.sum / a.n > 1 / 38) onSlow();
      a.n = a.sum = 0;
    }
  });
  return null;
}

export default function HouseScene({
  state,
  active,
  onReady,
  mode,
}: {
  state: RefObject<HeroState>;
  active: boolean;
  onReady: () => void;
  mode: SceneMode;
}) {
  const [q] = useState(getQuality);
  const [warm, setWarm] = useState(false);
  // Graceful degradation: if frames stay slow, step the pixel ratio down (never
  // below 1). The post-processing chain itself (AO, MSAA) is fixed per device
  // tier — rebuilding it at runtime breaks the multisample resolve.
  const [drop, setDrop] = useState(0);
  const base = q.dpr[mode === "hero" ? 0 : 1];
  const dpr = Math.max(1, base - drop * 0.15);
  const { ao, msaa } = q;

  // Parents pass inline callbacks; keep the warm-up effect from re-running on each render.
  const readyRef = useRef(onReady);
  useEffect(() => {
    readyRef.current = onReady;
  });
  const done = useCallback(() => {
    setWarm(true);
    readyRef.current();
  }, []);
  const slow = useCallback(() => setDrop((d) => Math.min(4, d + 1)), []);

  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={[1, dpr]}
      frameloop={warm && active ? "demand" : "never"}
      resize={{ offsetSize: true, scroll: false, debounce: { scroll: 50, resize: 150 } }}
      camera={{ fov: 30, near: 0.5, far: 400, position: [18, 10, 30] }}
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }}
    >
      <fog attach="fog" args={["#5b6684", 70, 230]} />
      <HeroStateProvider state={state} scene={mode}>
        <Kick active={active} />
        <Warmup onDone={done} />
        <ShadowDriver />
        {warm && <Adaptive onSlow={slow} />}
        <Rig mode={mode} drift={q.drift} />
        <Sky mode={mode} />
        <Lights mode={mode} shadow={q.shadow} />
        {mode === "build" && <StageHighlights />}
        {/* Mirrored plan: porch and car on the right, clear of the headline. */}
        <group scale={[-1, 1, 1]}>
          <House />
        </group>
      </HeroStateProvider>
      <EffectComposer multisampling={msaa}>
        {ao ? <N8AO halfRes aoRadius={1.6} distanceFalloff={1} intensity={2.4} quality="medium" /> : <></>}
        <Bloom mipmapBlur luminanceThreshold={0.85} luminanceSmoothing={0.2} intensity={0.75} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette offset={0.3} darkness={0.55} />
      </EffectComposer>
    </Canvas>
  );
}
