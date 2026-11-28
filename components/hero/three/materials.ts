import * as THREE from "three";
import { createDecals, createTextures } from "./textures";

/*
 * Materials for the villa scene. Textures are drawn once and shared; the
 * material set is created per canvas (`scene` key) because a few of them are
 * animated per frame (interior glow, lamps, wall washes) and the hero and the
 * build section run at different points of the day.
 */

let textures: { t: ReturnType<typeof createTextures>; d: ReturnType<typeof createDecals> } | null = null;
const getTextures = () => (textures ??= { t: createTextures(), d: createDecals() });

const cache = new Map<string, Materials>();
export function getMaterials(scene: string): Materials {
  let m = cache.get(scene);
  if (!m) cache.set(scene, (m = build()));
  return m;
}

function build() {
  const { t, d } = getTextures();
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
  const wash = new THREE.MeshBasicMaterial({
    map: d.cone,
    color: "#ffb766",
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  return {
    // structure
    concrete: std({ map: t.concrete, color: "#b4b1ab", roughness: 0.92 }),
    brick: std({ map: t.brick, roughness: 0.95 }),
    // finishes
    plaster: std({ map: t.plaster, color: "#f1eee8", roughness: 0.8 }),
    plasterBright: std({ map: t.plaster, color: "#faf8f4", roughness: 0.75 }),
    greyPaint: std({ map: t.plaster, color: "#6f7174", roughness: 0.7 }),
    dark: std({ map: t.plaster, color: "#2f3033", roughness: 0.6, metalness: 0.05 }),
    granite: std({ map: t.concrete, color: "#4a4744", roughness: 0.45 }),
    slab: std({ map: t.slab, roughness: 0.55 }),
    stone: std({ map: t.stone, color: "#d6cdc2", roughness: 0.85 }),
    wood: std({ map: t.wood, color: "#c8955f", roughness: 0.45 }),
    boards: std({ map: t.boards, color: "#e0b48a", roughness: 0.5 }),
    door: std({ map: t.wood, color: "#a66c42", roughness: 0.38 }),
    metal: std({ color: "#17181a", metalness: 0.75, roughness: 0.3 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: "#5e7482",
      metalness: 0.1,
      roughness: 0.02,
      transparent: true,
      opacity: 0.38,
      envMapIntensity: 2.6,
      depthWrite: false,
    }),
    railGlass: new THREE.MeshPhysicalMaterial({
      color: "#d4e4e2",
      roughness: 0.02,
      transparent: true,
      opacity: 0.16,
      envMapIntensity: 2,
      depthWrite: false,
    }),
    // light
    interior: std({ map: d.interior, color: "#2a221c", emissiveMap: d.interior, emissive: "#ffffff", emissiveIntensity: 0, roughness: 1 }),
    interiorSkin: std({ map: t.plaster, color: "#d8c9b4", roughness: 0.9 }),
    lamp: std({ color: "#4a3a2a", emissive: "#ffd6a0", emissiveIntensity: 0 }),
    wash,
    // ground + garden
    paver: std({ map: t.paver, color: "#e4e0da", roughness: 0.7 }),
    lawn: std({ map: t.lawn, roughness: 1 }),
    soil: std({ map: t.soil, color: "#b39d88", roughness: 1 }),
    ground: std({ map: t.lawn, color: "#55604a", roughness: 1 }),
    asphalt: std({ map: t.asphalt, color: "#76767a", roughness: 0.9 }),
    kerb: std({ map: t.concrete, color: "#a19d97", roughness: 0.9 }),
    hedge: std({ map: t.hedge, roughness: 0.95 }),
    bark: std({ map: t.bark, roughness: 1 }),
    frond: std({ map: d.frond, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85 }),
    foliage: std({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }),
    pot: std({ map: t.concrete, color: "#55524f", roughness: 0.6 }),
    planterSoil: std({ color: "#2e241c", roughness: 1 }),
    // car
    paint: new THREE.MeshPhysicalMaterial({ color: "#16181c", metalness: 0.6, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.6 }),
    carGlass: new THREE.MeshPhysicalMaterial({ color: "#0b0d10", metalness: 0.2, roughness: 0.05, envMapIntensity: 2.2 }),
    chrome: std({ color: "#cfd2d6", metalness: 1, roughness: 0.18 }),
    tyre: std({ color: "#141414", roughness: 0.9 }),
    rim: std({ color: "#9a9ea4", metalness: 0.9, roughness: 0.28 }),
    headlamp: std({ color: "#ffffff", emissive: "#f2f6ff", emissiveIntensity: 0.4 }),
    taillamp: std({ color: "#5a0d0d", emissive: "#ff2a1a", emissiveIntensity: 0.3 }),
    // site setting-out and temporary works
    lime: new THREE.LineBasicMaterial({ color: "#f1ece2", transparent: true }),
    pit: std({ map: t.soil, color: "#5b4636", roughness: 1 }),
    spoil: std({ map: t.soil, color: "#9a7f66", roughness: 1 }),
    rebar: std({ color: "#7a4a30", metalness: 0.55, roughness: 0.55 }),
    surveyYellow: std({ color: "#e3b21c", roughness: 0.45 }),
    surveyDark: std({ color: "#1d1f22", roughness: 0.5, metalness: 0.3 }),
    alloy: std({ color: "#b9bcc0", metalness: 0.8, roughness: 0.35 }),
    pegRed: std({ color: "#d0402a", roughness: 0.6 }),
    pegWhite: std({ color: "#f2efe8", roughness: 0.6 }),
  };
}

export type Materials = ReturnType<typeof build>;
