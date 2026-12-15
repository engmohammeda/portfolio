import * as THREE from 'three';

/* ============================================================
   أرض الموقع — دوال الارتفاع، الطريق، الكنتور، الأشرطة
   كل شيء هنا حتمي (deterministic) — لا عشوائية، نفس النتيجة دائماً.
   ============================================================ */

export const SIZE = 46; // عرض الموقع (x و z)
export const SEG = 84; // تقسيمات الشبكة
export const BASE = -5.4; // قاع الكتلة
export const ROAD_HALF = 1.35; // نصف عرض الطريق

export const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** الارتفاع الخام قبل تسوية الطريق والمنصات */
function rawHeight(x: number, z: number): number {
  const hill = 3.7 * Math.exp(-((x + 10) ** 2 + (z + 8) ** 2) / 70);
  const rise = 1.9 * Math.exp(-((x - 12) ** 2 + (z - 11) ** 2) / 55);
  const dip = -1.3 * Math.exp(-((x - 4) ** 2 + (z + 13) ** 2) / 34);
  const waves =
    1.25 * Math.sin(x * 0.17 + 0.6) * Math.cos(z * 0.14 - 0.5) +
    0.7 * Math.sin(x * 0.33 - z * 0.24 + 1.7) +
    0.32 * Math.sin(x * 0.71 + 1.1) * Math.sin(z * 0.63 + 0.3);
  return waves + hill + rise + dip + 0.4;
}

export interface RoadSample {
  x: number;
  y: number;
  z: number;
  tx: number;
  tz: number;
  d: number;
}

function buildRoad(): RoadSample[] {
  const ctrl: [number, number][] = [
    [-23.4, 4.5],
    [-15, 2.2],
    [-7, 5.2],
    [-0.5, 1.2],
    [4.2, -5],
    [11, -3.2],
    [17, 2.6],
    [23.4, 5.2],
  ];
  const curve = new THREE.CatmullRomCurve3(
    ctrl.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    'catmullrom',
    0.5,
  );
  const N = 280;
  const pts = curve.getSpacedPoints(N);
  const hs = pts.map((p) => rawHeight(p.x, p.z));

  // تنعيم المنسوب الطولي للطريق
  const R = 9;
  for (let pass = 0; pass < 3; pass++) {
    const src = hs.slice();
    for (let i = 0; i <= N; i++) {
      let s = 0;
      let c = 0;
      for (let k = -R; k <= R; k++) {
        const j = Math.min(N, Math.max(0, i + k));
        s += src[j];
        c++;
      }
      hs[i] = s / c;
    }
  }

  const samples: RoadSample[] = [];
  let d = 0;
  for (let i = 0; i <= N; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(N, i + 1)];
    let tx = b.x - a.x;
    let tz = b.z - a.z;
    const l = Math.hypot(tx, tz) || 1;
    tx /= l;
    tz /= l;
    if (i > 0) d += pts[i].distanceTo(pts[i - 1]);
    samples.push({ x: pts[i].x, y: hs[i], z: pts[i].z, tx, tz, d });
  }
  return samples;
}

export const road = buildRoad();

/** عيّنة من الطريق عند نسبة من طوله (0..1) */
export function roadAt(frac: number): RoadSample {
  return road[Math.min(road.length - 1, Math.max(0, Math.round(frac * (road.length - 1))))];
}

/** منصات مستوية: المبنى، منطقة التقسيم */
const PADS = [
  { x: 13, z: -13.5, hx: 4.5, hz: 3.7, margin: 3.4 },
  { x: -11.5, z: 14, hx: 7.4, hz: 4.8, margin: 3.2 },
].map((p) => ({ ...p, h: rawHeight(p.x, p.z) }));

export function heightAt(x: number, z: number): number {
  let h = rawHeight(x, z);

  for (const p of PADS) {
    const dx = Math.max(Math.abs(x - p.x) - p.hx, 0);
    const dz = Math.max(Math.abs(z - p.z) - p.hz, 0);
    const d = Math.hypot(dx, dz);
    if (d < p.margin) {
      const k = smoothstep(0, p.margin, d);
      h = p.h * (1 - k) + h * k;
    }
  }

  // حفر سرير الطريق
  let best = Infinity;
  let by = 0;
  for (let i = 0; i < road.length; i += 2) {
    const s = road[i];
    const dx = x - s.x;
    const dz = z - s.z;
    const dd = dx * dx + dz * dz;
    if (dd < best) {
      best = dd;
      by = s.y;
    }
  }
  const dist = Math.sqrt(best);
  const flat = ROAD_HALF + 0.7;
  if (dist < flat + 3.4) {
    const k = smoothstep(flat, flat + 3.4, dist);
    h = by * (1 - k) + h * k;
  }
  return h;
}

/* ------------------------------------------------------------------ */
/*  سطح الأرض                                                           */
/* ------------------------------------------------------------------ */

export function buildTerrain() {
  const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const heights = new Float32Array(pos.count);
  const colors = new Float32Array(pos.count * 3);

  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    const h = heightAt(pos.getX(i), pos.getZ(i));
    pos.setY(i, h);
    heights[i] = h;
    if (h < min) min = h;
    if (h > max) max = h;
  }

  const cLow = new THREE.Color(0x1b1e22);
  const cHigh = new THREE.Color(0x5d6670);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = (heights[i] - min) / (max - min);
    c.copy(cLow).lerp(cHigh, Math.pow(t, 1.15));
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 0.9,
    metalness: 0.02,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return { mesh, heights, min, max };
}

/* ------------------------------------------------------------------ */
/*  جدران الطبقات (ال strata)                                            */
/* ------------------------------------------------------------------ */

export function buildWalls(): THREE.Mesh {
  const ROWS = 9;
  const palette = [
    0x0f1012, 0x1a1b1e, 0x26211b, 0x15161a, 0x2e281f, 0x1c1d20, 0x121315, 0x29241c, 0x18191c,
  ];
  const positions: number[] = [];
  const colors: number[] = [];
  const cell = SIZE / SEG;
  const half = SIZE / 2;
  const col = new THREE.Color();

  const sides: ((i: number) => [number, number])[] = [
    (i) => [-half + i * cell, -half],
    (i) => [half, -half + i * cell],
    (i) => [half - i * cell, half],
    (i) => [-half, half - i * cell],
  ];

  for (const side of sides) {
    for (let r = 0; r < ROWS; r++) {
      col.setHex(palette[r % palette.length]);
      const f0 = r / ROWS;
      const f1 = (r + 1) / ROWS;
      for (let i = 0; i < SEG; i++) {
        const [x0, z0] = side(i);
        const [x1, z1] = side(i + 1);
        const t0 = heightAt(x0, z0);
        const t1 = heightAt(x1, z1);
        const a0 = BASE + (t0 - BASE) * f0;
        const a1 = BASE + (t0 - BASE) * f1;
        const b0 = BASE + (t1 - BASE) * f0;
        const b1 = BASE + (t1 - BASE) * f1;
        positions.push(x0, a0, z0, x1, b0, z1, x0, a1, z0, x1, b0, z1, x1, b1, z1, x0, a1, z0);
        for (let k = 0; k < 6; k++) colors.push(col.r, col.g, col.b);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 1,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

/* ------------------------------------------------------------------ */
/*  خطوط الكنتور — marching squares                                      */
/* ------------------------------------------------------------------ */

export function buildContours(heights: Float32Array, min: number, max: number) {
  const cell = SIZE / SEG;
  const half = SIZE / 2;
  const W = SEG + 1;
  const step = 0.42;
  const minor: number[] = [];
  const major: number[] = [];
  const first = Math.ceil(min / step) * step;
  let idx = 0;

  for (let L = first; L < max; L += step, idx++) {
    const out = idx % 4 === 0 ? major : minor;
    const y = L + 0.05;
    for (let j = 0; j < SEG; j++) {
      for (let i = 0; i < SEG; i++) {
        const va = heights[i + j * W];
        const vb = heights[i + 1 + j * W];
        const vc = heights[i + 1 + (j + 1) * W];
        const vd = heights[i + (j + 1) * W];
        const code = (va > L ? 8 : 0) | (vb > L ? 4 : 0) | (vc > L ? 2 : 0) | (vd > L ? 1 : 0);
        if (code === 0 || code === 15) continue;
        const x0 = -half + i * cell;
        const z0 = -half + j * cell;
        const x1 = x0 + cell;
        const z1 = z0 + cell;
        const lerp = (p: number, q: number) => (L - p) / (q - p);
        const T = [x0 + cell * lerp(va, vb), z0];
        const R = [x1, z0 + cell * lerp(vb, vc)];
        const B = [x0 + cell * lerp(vd, vc), z1];
        const Lf = [x0, z0 + cell * lerp(va, vd)];
        const seg = (p: number[], q: number[]) => out.push(p[0], y, p[1], q[0], y, q[1]);
        switch (code) {
          case 1:
          case 14:
            seg(Lf, B);
            break;
          case 2:
          case 13:
            seg(B, R);
            break;
          case 3:
          case 12:
            seg(Lf, R);
            break;
          case 4:
          case 11:
            seg(T, R);
            break;
          case 6:
          case 9:
            seg(T, B);
            break;
          case 7:
          case 8:
            seg(T, Lf);
            break;
          case 5:
            seg(T, Lf);
            seg(B, R);
            break;
          case 10:
            seg(T, R);
            seg(Lf, B);
            break;
        }
      }
    }
  }

  const make = (arr: number[], color: number, opacity: number) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
    return new THREE.LineSegments(g, m);
  };

  return {
    minor: make(minor, 0xffffff, 0.13),
    major: make(major, 0xffd100, 0.5),
  };
}

/* ------------------------------------------------------------------ */
/*  أشرطة الطريق                                                         */
/* ------------------------------------------------------------------ */

export function ribbon(
  samples: RoadSample[],
  halfWidth: number,
  offset: number,
  lift: number,
  dash?: { on: number; off: number; phase?: number },
): THREE.BufferGeometry {
  const pos: number[] = [];
  for (let i = 0; i < samples.length - 1; i++) {
    const a = samples[i];
    const b = samples[i + 1];
    if (dash) {
      const m = (a.d + (dash.phase ?? 0)) % (dash.on + dash.off);
      if (m >= dash.on) continue;
    }
    const an = [-a.tz, a.tx];
    const bn = [-b.tz, b.tx];
    const aL = [a.x + an[0] * (offset + halfWidth), a.y + lift, a.z + an[1] * (offset + halfWidth)];
    const aR = [a.x + an[0] * (offset - halfWidth), a.y + lift, a.z + an[1] * (offset - halfWidth)];
    const bL = [b.x + bn[0] * (offset + halfWidth), b.y + lift, b.z + bn[1] * (offset + halfWidth)];
    const bR = [b.x + bn[0] * (offset - halfWidth), b.y + lift, b.z + bn[1] * (offset - halfWidth)];
    pos.push(...aL, ...bL, ...aR, ...aR, ...bL, ...bR);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** خط مستقيم مرسوم فوق الأرض */
export function drapedSegments(
  segments: [number, number, number, number][],
  lift = 0.07,
  steps = 20,
): THREE.BufferGeometry {
  const pos: number[] = [];
  for (const [x1, z1, x2, z2] of segments) {
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      const ax = x1 + (x2 - x1) * t0;
      const az = z1 + (z2 - z1) * t0;
      const bx = x1 + (x2 - x1) * t1;
      const bz = z1 + (z2 - z1) * t1;
      pos.push(ax, heightAt(ax, az) + lift, az, bx, heightAt(bx, bz) + lift, bz);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return g;
}

/** شبكة أرضية تتلاشى مع المسافة (خارج الكتلة) */
export function buildGroundGrid(extent = 96, step = 4): THREE.LineSegments {
  const pos: number[] = [];
  const col: number[] = [];
  const c = new THREE.Color(0xffd100);
  const fade = (x: number, z: number) => {
    const d = Math.hypot(x, z) / extent;
    return Math.max(0, 1 - d) ** 1.6 * 0.2;
  };
  const seg = 6; // تقسيم كل خط لتدرّج الشفافية
  for (let v = -extent; v <= extent; v += step) {
    for (let u = -extent; u < extent; u += seg) {
      pos.push(u, 0, v, u + seg, 0, v);
      col.push(c.r, c.g, c.b, fade(u, v), c.r, c.g, c.b, fade(u + seg, v));
      pos.push(v, 0, u, v, 0, u + seg);
      col.push(c.r, c.g, c.b, fade(v, u), c.r, c.g, c.b, fade(v, u + seg));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  const m = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  return new THREE.LineSegments(g, m);
}

/** بقعة ظل/توهج شعاعية */
export function radialTexture(inner: string, outer: string): THREE.CanvasTexture {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
