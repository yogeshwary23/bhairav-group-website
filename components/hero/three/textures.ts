import * as THREE from "three";

/**
 * Procedural material textures, drawn once on a canvas at runtime so the hero
 * needs no texture downloads. UVs in the house are in metres, so `tile` is
 * the real-world size one texture repeat covers.
 */

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function make(size: number, tile: number, draw: (g: CanvasRenderingContext2D, s: number, r: () => number) => void, seed = 7) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  draw(g, size, rng(seed));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.repeat.set(1 / tile, 1 / tile);
  return t;
}

function grain(g: CanvasRenderingContext2D, s: number, r: () => number, amount: number, alpha: number, light = true) {
  for (let i = 0; i < amount; i++) {
    const v = r();
    g.fillStyle = light && v > 0.5 ? `rgba(255,255,255,${alpha * r()})` : `rgba(0,0,0,${alpha * r()})`;
    const d = 1 + r() * 2;
    g.fillRect(r() * s, r() * s, d, d);
  }
}

function blotches(g: CanvasRenderingContext2D, s: number, r: () => number, n: number, alpha: number) {
  for (let i = 0; i < n; i++) {
    const x = r() * s, y = r() * s, rad = s * (0.05 + r() * 0.15);
    const grd = g.createRadialGradient(x, y, 0, x, y, rad);
    const dark = r() > 0.5;
    grd.addColorStop(0, dark ? `rgba(0,0,0,${alpha})` : `rgba(255,255,255,${alpha})`);
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, s, s);
  }
}

export function createTextures() {
  const plaster = make(512, 2, (g, s, r) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, s, s);
    blotches(g, s, r, 10, 0.014);
    grain(g, s, r, 9000, 0.04);
  });

  const concrete = make(512, 2.4, (g, s, r) => {
    g.fillStyle = "#d9d7d2";
    g.fillRect(0, 0, s, s);
    blotches(g, s, r, 16, 0.035);
    grain(g, s, r, 14000, 0.1);
    // formwork board joints
    g.strokeStyle = "rgba(0,0,0,0.07)";
    for (let y = 0; y < s; y += s / 4) {
      g.beginPath();
      g.moveTo(0, y + 0.5);
      g.lineTo(s, y + 0.5);
      g.stroke();
    }
  }, 11);

  // Red clay brick, stretcher bond: 230 × 75 mm bricks with 10 mm joints.
  const brick = make(1024, 1.2, (g, s, r) => {
    const px = s / 1.2;
    const bw = 0.23 * px, bh = 0.075 * px, j = 0.01 * px;
    g.fillStyle = "#b8ab9b";
    g.fillRect(0, 0, s, s);
    const rows = Math.ceil(s / (bh + j));
    for (let row = 0; row < rows; row++) {
      const y = row * (bh + j);
      const off = row % 2 ? (bw + j) / 2 : 0;
      for (let x = -off; x < s; x += bw + j) {
        const h = 8 + r() * 10, l = 30 + r() * 14, sat = 45 + r() * 15;
        g.fillStyle = `hsl(${h} ${sat}% ${l}%)`;
        g.fillRect(x, y, bw, bh);
      }
    }
    grain(g, s, r, 22000, 0.12);
  }, 3);

  // Ledgestone cladding: long thin strips in warm greys.
  const stone = make(1024, 1.6, (g, s, r) => {
    g.fillStyle = "#2a2724";
    g.fillRect(0, 0, s, s);
    let y = 0;
    while (y < s) {
      const h = s * (0.025 + r() * 0.035);
      let x = -r() * s * 0.2;
      while (x < s) {
        const w = s * (0.12 + r() * 0.28);
        const l = 34 + r() * 26;
        g.fillStyle = `hsl(${28 + r() * 12} ${8 + r() * 10}% ${l}%)`;
        g.fillRect(x + 2, y + 2, w - 4, h - 3);
        x += w;
      }
      y += h;
    }
    grain(g, s, r, 26000, 0.16);
  }, 5);

  const paver = make(512, 1.5, (g, s, r) => {
    const n = 3;
    const cell = s / n;
    g.fillStyle = "#6f6b66";
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < n; i++)
      for (let k = 0; k < n; k++) {
        g.fillStyle = `hsl(30 4% ${46 + r() * 8}%)`;
        g.fillRect(i * cell + 3, k * cell + 3, cell - 6, cell - 6);
      }
    grain(g, s, r, 9000, 0.12);
  }, 13);

  const lawn = make(512, 3, (g, s, r) => {
    g.fillStyle = "#3d5a2c";
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 26000; i++) {
      g.fillStyle = `hsla(${85 + r() * 30} ${35 + r() * 25}% ${18 + r() * 22}% / 0.8)`;
      g.fillRect(r() * s, r() * s, 1.5, 2 + r() * 3);
    }
  }, 17);

  const soil = make(512, 2.5, (g, s, r) => {
    g.fillStyle = "#4f3f32";
    g.fillRect(0, 0, s, s);
    blotches(g, s, r, 18, 0.05);
    grain(g, s, r, 40000, 0.22);
  }, 19);

  const wood = make(512, 1, (g, s, r) => {
    g.fillStyle = "#7a4e2d";
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 220; i++) {
      const x = r() * s;
      g.strokeStyle = `rgba(${r() > 0.5 ? "40,20,8" : "170,110,60"},${0.08 + r() * 0.15})`;
      g.lineWidth = 1 + r() * 2;
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + r() * 6 - 3, s * 0.3, x + r() * 6 - 3, s * 0.7, x + r() * 4 - 2, s);
      g.stroke();
    }
  }, 23);

  // Exterior wood cladding: 120 mm boards with shadow gaps and grain.
  const boards = make(1024, 1.2, (g, s, r) => {
    const n = 10, bh = s / n;
    for (let i = 0; i < n; i++) {
      const l = 30 + r() * 9;
      g.fillStyle = `hsl(${24 + r() * 6} ${42 + r() * 10}% ${l}%)`;
      g.fillRect(0, i * bh, s, bh);
      for (let k = 0; k < 40; k++) {
        const y = i * bh + r() * bh;
        g.strokeStyle = `rgba(${r() > 0.5 ? "50,25,10" : "200,140,90"},${0.06 + r() * 0.12})`;
        g.lineWidth = 0.6 + r() * 1.6;
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(s * 0.3, y + r() * 4 - 2, s * 0.6, y + r() * 4 - 2, s, y + r() * 2 - 1);
        g.stroke();
      }
      g.fillStyle = "rgba(20,10,4,0.75)";
      g.fillRect(0, i * bh, s, 3);
    }
  }, 29);

  const asphalt = make(512, 4, (g, s, r) => {
    g.fillStyle = "#3a3a3c";
    g.fillRect(0, 0, s, s);
    blotches(g, s, r, 14, 0.05);
    grain(g, s, r, 30000, 0.12);
  }, 31);

  // Large-format grey stone panels (600 × 1200 mm) with hairline joints.
  const slab = make(1024, 2.4, (g, s, r) => {
    const px = s / 2.4, w = 1.2 * px, h = 0.6 * px;
    for (let y = 0; y < s; y += h)
      for (let x = 0; x < s; x += w) {
        g.fillStyle = `hsl(30 3% ${72 + r() * 7}%)`;
        g.fillRect(x, y, w, h);
        for (let k = 0; k < 6; k++) {
          const cx = x + r() * w, cy = y + r() * h, rad = 20 + r() * 80;
          const grd = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
          grd.addColorStop(0, `rgba(${r() > 0.5 ? "255,255,255" : "90,85,80"},0.06)`);
          grd.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = grd;
          g.fillRect(x, y, w, h);
        }
      }
    grain(g, s, r, 30000, 0.07);
    g.fillStyle = "rgba(40,38,36,0.55)";
    for (let y = 0; y < s; y += h) g.fillRect(0, y, s, 2);
    for (let y = 0; y < s; y += h) for (let x = 0; x < s; x += w) g.fillRect(x, y, 2, h);
  }, 37);

  // Clipped hedge: dense small leaves.
  const hedge = make(512, 1, (g, s, r) => {
    g.fillStyle = "#1d2e17";
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 9000; i++) {
      const x = r() * s, y = r() * s, a = r() * Math.PI;
      g.fillStyle = `hsl(${88 + r() * 28} ${30 + r() * 25}% ${12 + r() * 26}%)`;
      g.beginPath();
      g.ellipse(x, y, 3 + r() * 4, 1.6 + r() * 2, a, 0, Math.PI * 2);
      g.fill();
    }
  }, 41);

  // Ringed palm trunk.
  const bark = make(256, 1, (g, s, r) => {
    g.fillStyle = "#6b5a48";
    g.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 10 + r() * 6) {
      g.fillStyle = `rgba(40,30,22,${0.35 + r() * 0.3})`;
      g.fillRect(0, y, s, 2 + r() * 3);
    }
    grain(g, s, r, 6000, 0.18);
  }, 43);

  return { plaster, concrete, brick, stone, paver, lawn, soil, wood, boards, asphalt, slab, hedge, bark };
}

/** Non-tiling textures (UV 0–1): interiors behind glass, light cones, palm fronds. */
export function createDecals() {
  const canvas = (w: number, h: number) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return [c, c.getContext("2d")!] as const;
  };
  const tex = (c: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };

  // A warm living room seen through glass: walls, ceiling cove, sheer curtains, furniture.
  const [ic, ig] = canvas(512, 384);
  const wall = ig.createRadialGradient(256, 150, 20, 256, 170, 330);
  wall.addColorStop(0, "#f4d6ae");
  wall.addColorStop(0.55, "#c99a6a");
  wall.addColorStop(1, "#6e4c33");
  ig.fillStyle = wall;
  ig.fillRect(0, 0, 512, 384);
  ig.fillStyle = "#fff1da";
  ig.fillRect(0, 26, 512, 6);
  ig.fillStyle = "rgba(60,40,26,0.85)";
  ig.fillRect(0, 300, 512, 84);
  ig.fillStyle = "rgba(255,230,200,0.25)";
  ig.fillRect(0, 300, 512, 3);
  ig.fillStyle = "rgba(70,50,35,0.55)";
  ig.fillRect(250, 120, 90, 64);
  ig.strokeStyle = "rgba(240,220,190,0.6)";
  ig.lineWidth = 3;
  ig.strokeRect(250, 120, 90, 64);
  ig.fillStyle = "#4b372a";
  ig.beginPath();
  ig.roundRect(130, 248, 230, 56, 10);
  ig.fill();
  ig.fillStyle = "#5c4433";
  ig.beginPath();
  ig.roundRect(140, 226, 210, 34, 8);
  ig.fill();
  const lamp = ig.createRadialGradient(420, 200, 2, 420, 200, 70);
  lamp.addColorStop(0, "rgba(255,240,210,0.95)");
  lamp.addColorStop(1, "rgba(255,200,140,0)");
  ig.fillStyle = lamp;
  ig.fillRect(340, 120, 160, 160);
  for (const x0 of [0, 452]) {
    for (let x = x0; x < x0 + 60; x += 6) {
      ig.fillStyle = `rgba(255,244,228,${0.18 + ((x / 6) % 2) * 0.12})`;
      ig.fillRect(x, 32, 5, 268);
    }
  }
  const interior = tex(ic);

  // Wall-wash cone from a sconce: bright at the source, fading along the throw.
  const [cc, cg] = canvas(128, 256);
  for (let y = 0; y < 256; y++) {
    const t = y / 255;
    const half = 6 + t * 58;
    const a = Math.pow(1 - t, 1.6);
    const grd = cg.createLinearGradient(64 - half, 0, 64 + half, 0);
    grd.addColorStop(0, "rgba(255,255,255,0)");
    grd.addColorStop(0.5, `rgba(255,255,255,${a})`);
    grd.addColorStop(1, "rgba(255,255,255,0)");
    cg.fillStyle = grd;
    cg.fillRect(64 - half, y, half * 2, 1);
  }
  const cone = new THREE.CanvasTexture(cc);

  // Palm frond: rachis with drooping leaflets, on transparent ground.
  const [fc, fg] = canvas(128, 512);
  fg.strokeStyle = "#5b6b2f";
  fg.lineWidth = 4;
  fg.beginPath();
  fg.moveTo(64, 0);
  fg.lineTo(64, 512);
  fg.stroke();
  for (let y = 8; y < 500; y += 7) {
    const len = 58 * Math.sin((y / 512) * Math.PI * 0.95 + 0.08);
    for (const dir of [-1, 1]) {
      fg.strokeStyle = `hsl(${78 + Math.random() * 18} ${38 + Math.random() * 18}% ${22 + Math.random() * 16}%)`;
      fg.lineWidth = 3;
      fg.beginPath();
      fg.moveTo(64, y);
      fg.quadraticCurveTo(64 + dir * len * 0.6, y + 6, 64 + dir * len, y + 22);
      fg.stroke();
    }
  }
  const frond = tex(fc);

  return { interior, cone, frond };
}

export type Textures = ReturnType<typeof createTextures>;
