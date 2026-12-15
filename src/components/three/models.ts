import * as THREE from 'three';

/* ============================================================
   مجسّمات الموقع — تُبنى كلها من أشكال أولية (procedural)
   بألوان السلامة: أصفر + أسود + فولاذ.
   ============================================================ */

export const mat = {
  yellow: new THREE.MeshStandardMaterial({ color: 0xffd100, roughness: 0.42, metalness: 0.08 }),
  black: new THREE.MeshStandardMaterial({ color: 0x121315, roughness: 0.5, metalness: 0.3 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x25282c, roughness: 0.6, metalness: 0.3 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xa3a9b0, roughness: 0.28, metalness: 0.9 }),
  glass: new THREE.MeshStandardMaterial({
    color: 0x06131f,
    roughness: 0.06,
    metalness: 0.95,
    emissive: 0x0c3346,
    emissiveIntensity: 0.7,
  }),
  lime: new THREE.MeshBasicMaterial({ color: 0xc6f53f, toneMapped: false }),
  screen: new THREE.MeshBasicMaterial({ color: 0x14332b }),
  concrete: new THREE.MeshStandardMaterial({ color: 0x2f3338, roughness: 0.9, metalness: 0.02 }),
  concreteDark: new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.95, metalness: 0.02 }),
};

const UP = new THREE.Vector3(0, 1, 0);

function cyl(rTop: number, rBottom: number, h: number, material: THREE.Material, seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg), material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function box(w: number, h: number, d: number, material: THREE.Material) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function between(a: THREE.Vector3, b: THREE.Vector3, r: number, material: THREE.Material, seg = 12) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const m = cyl(r, r, len, material, seg);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(UP, dir.normalize());
  return m;
}

/* ------------------------------------------------------------------ */
/*  جهاز التوتال ستيشن                                                   */
/* ------------------------------------------------------------------ */

export interface StationRig {
  root: THREE.Group;
  alidade: THREE.Group;
  telescope: THREE.Group;
  beamAnchor: THREE.Object3D;
  /** ارتفاع محور المنظار فوق قاعدة الحامل (بالوحدات بعد التحجيم) */
  pivotHeight: number;
}

const HEAD_Y = 2.5;
const STATION_SCALE = 1.25;

export function createTotalStation(): StationRig {
  const root = new THREE.Group();

  // الحامل الثلاثي
  for (let k = 0; k < 3; k++) {
    const ang = ((k * 120 + 90) * Math.PI) / 180;
    const top = new THREE.Vector3(Math.cos(ang) * 0.27, HEAD_Y, Math.sin(ang) * 0.27);
    const foot = new THREE.Vector3(Math.cos(ang) * 1.42, 0, Math.sin(ang) * 1.42);
    const mid = new THREE.Vector3().lerpVectors(top, foot, 0.56);
    const low = new THREE.Vector3().lerpVectors(top, foot, 0.5);
    root.add(between(top, mid, 0.092, mat.yellow));
    root.add(between(low, foot, 0.058, mat.steel));
    const clamp = box(0.21, 0.15, 0.21, mat.black);
    clamp.position.copy(mid);
    root.add(clamp);
    const spike = cyl(0.06, 0.005, 0.24, mat.black, 10);
    spike.position.copy(foot).setY(0.02);
    root.add(spike);
  }

  const plate = cyl(0.4, 0.36, 0.14, mat.black, 28);
  plate.position.y = HEAD_Y + 0.07;
  root.add(plate);

  const trib = cyl(0.3, 0.34, 0.14, mat.dark, 28);
  trib.position.y = HEAD_Y + 0.21;
  root.add(trib);

  for (let k = 0; k < 3; k++) {
    const ang = ((k * 120 + 30) * Math.PI) / 180;
    const screw = cyl(0.055, 0.055, 0.16, mat.steel, 12);
    screw.position.set(Math.cos(ang) * 0.25, HEAD_Y + 0.36, Math.sin(ang) * 0.25);
    root.add(screw);
  }

  const tribTop = cyl(0.3, 0.3, 0.07, mat.black, 28);
  tribTop.position.y = HEAD_Y + 0.47;
  root.add(tribTop);

  // الأليداد — يدور أفقياً
  const alidade = new THREE.Group();
  alidade.position.y = HEAD_Y + 0.5;
  root.add(alidade);

  const base = cyl(0.27, 0.29, 0.1, mat.dark, 28);
  base.position.y = 0.05;
  alidade.add(base);

  const body = box(0.68, 0.36, 0.46, mat.yellow);
  body.position.y = 0.28;
  alidade.add(body);

  const panel = box(0.56, 0.3, 0.06, mat.black);
  panel.position.set(0, 0.27, 0.26);
  alidade.add(panel);

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.13), mat.screen);
  screen.position.set(-0.13, 0.29, 0.292);
  alidade.add(screen);

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const key = new THREE.Mesh(new THREE.PlaneGeometry(0.034, 0.034), mat.lime);
      key.position.set(0.05 + c * 0.055, 0.33 - r * 0.055, 0.292);
      alidade.add(key);
    }
  }

  for (const sx of [-1, 1]) {
    const std = box(0.15, 0.68, 0.4, mat.yellow);
    std.position.set(sx * 0.275, 0.74, 0);
    alidade.add(std);
    const post = box(0.07, 0.22, 0.26, mat.black);
    post.position.set(sx * 0.275, 1.19, 0);
    alidade.add(post);
  }

  const bar = box(0.62, 0.07, 0.26, mat.black);
  bar.position.y = 1.32;
  alidade.add(bar);

  const knob = cyl(0.07, 0.07, 0.09, mat.black, 16);
  knob.rotation.z = Math.PI / 2;
  knob.position.set(0.385, 0.74, 0.02);
  alidade.add(knob);

  const knob2 = cyl(0.06, 0.06, 0.09, mat.black, 16);
  knob2.rotation.z = Math.PI / 2;
  knob2.position.set(-0.385, 0.56, 0.02);
  alidade.add(knob2);

  const led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), mat.lime);
  led.position.set(0.24, 0.5, 0.235);
  alidade.add(led);

  // المنظار — يميل رأسياً
  const telescope = new THREE.Group();
  telescope.position.y = 0.74;
  alidade.add(telescope);

  const barrel = cyl(0.125, 0.125, 0.66, mat.dark, 28);
  barrel.rotation.x = Math.PI / 2;
  telescope.add(barrel);

  const ring = cyl(0.15, 0.15, 0.07, mat.steel, 28);
  ring.rotation.x = Math.PI / 2;
  ring.position.z = 0.33;
  telescope.add(ring);

  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.118, 28), mat.glass);
  lens.position.z = 0.367;
  telescope.add(lens);

  const band = cyl(0.133, 0.133, 0.06, mat.yellow, 28);
  band.rotation.x = Math.PI / 2;
  band.position.z = 0.1;
  telescope.add(band);

  const eye = cyl(0.07, 0.085, 0.16, mat.black, 20);
  eye.rotation.x = Math.PI / 2;
  eye.position.z = -0.4;
  telescope.add(eye);

  const beamAnchor = new THREE.Object3D();
  beamAnchor.position.z = 0.38;
  telescope.add(beamAnchor);

  root.scale.setScalar(STATION_SCALE);

  return {
    root,
    alidade,
    telescope,
    beamAnchor,
    pivotHeight: (HEAD_Y + 0.5 + 0.74) * STATION_SCALE,
  };
}

/* ------------------------------------------------------------------ */
/*  عصا المنشور                                                         */
/* ------------------------------------------------------------------ */

export function createPrismPole(): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const seg = cyl(0.042, 0.042, 0.55, i % 2 === 0 ? mat.yellow : mat.black, 12);
    seg.position.y = 0.275 + i * 0.55;
    g.add(seg);
  }
  const head = box(0.28, 0.28, 0.12, mat.yellow);
  head.position.y = 2.36;
  g.add(head);
  const prism = new THREE.Mesh(new THREE.CircleGeometry(0.095, 20), mat.glass);
  prism.position.set(0, 2.36, 0.062);
  g.add(prism);
  const tip = cyl(0.042, 0.004, 0.18, mat.steel, 10);
  tip.position.y = -0.05;
  g.add(tip);
  for (const s of [-1, 1]) {
    g.add(
      between(new THREE.Vector3(0, 1.35, 0), new THREE.Vector3(s * 0.75, 0, 0.3), 0.026, mat.steel, 8),
    );
  }
  return g;
}

/* ------------------------------------------------------------------ */
/*  هيكل المبنى                                                          */
/* ------------------------------------------------------------------ */

export function createBuilding(): THREE.Group {
  const g = new THREE.Group();
  const W = 7.2;
  const D = 5.6;
  const FH = 1.3;
  const FLOORS = 3;

  const pad = box(W + 1.4, 0.14, D + 1.4, mat.concreteDark);
  pad.position.y = -0.05;
  g.add(pad);

  for (let f = 0; f <= FLOORS; f++) {
    const slab = box(W, 0.14, D, mat.concrete);
    slab.position.y = 0.1 + f * FH;
    g.add(slab);
    if (f === 1 || f === 3) {
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(slab.geometry),
        new THREE.LineBasicMaterial({ color: 0xffd100, toneMapped: false }),
      );
      edges.position.copy(slab.position);
      g.add(edges);
    }
  }

  const cols = 4;
  const rows = 3;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const col = box(0.22, FLOORS * FH, 0.22, mat.concrete);
      col.position.set(
        -W / 2 + 0.3 + (i * (W - 0.6)) / (cols - 1),
        0.1 + (FLOORS * FH) / 2,
        -D / 2 + 0.3 + (j * (D - 0.6)) / (rows - 1),
      );
      g.add(col);
    }
  }

  const core = box(1.5, FLOORS * FH + 0.25, 1.5, mat.concreteDark);
  core.position.set(1.4, 0.1 + (FLOORS * FH) / 2, -0.8);
  g.add(core);

  return g;
}

/* ------------------------------------------------------------------ */
/*  علامة نقطة مرفوعة                                                    */
/* ------------------------------------------------------------------ */

export function createPointMarker(color: number): THREE.Group {
  const g = new THREE.Group();
  const basic = new THREE.MeshBasicMaterial({ color, toneMapped: false });
  const pin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.8, 8),
    new THREE.MeshBasicMaterial({ color: 0xf2efe6, transparent: true, opacity: 0.7 }),
  );
  pin.position.y = 0.4;
  g.add(pin);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), basic);
  head.position.y = 0.86;
  g.add(head);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.2, 0.27, 36),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  g.add(ring);
  return g;
}
