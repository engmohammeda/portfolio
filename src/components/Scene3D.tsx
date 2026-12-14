import { Component, type ComponentRef, type ReactNode, type RefObject, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";

export type SurveyPoint = { id: number; no: number; x: number; y: number; z: number };
export type RawPoint = { x: number; y: number; z: number };

/* ------------------------------------------------- shared terrain elevation */
export const terrainH = (x: number, z: number) => {
  const flat = THREE.MathUtils.smoothstep(Math.max(Math.abs(x), Math.abs(z)), 4.3, 7.2);
  return (
    (0.42 * Math.sin(x * 0.55) * Math.cos(z * 0.47) +
      0.22 * Math.sin(x * 1.1 + z * 0.83) +
      0.1 * Math.cos(x * 1.9 - z * 1.3)) *
      flat -
    0.06
  );
};

const SIZE = 34;
const SEG = 72;
const PAD = 4;
const PIVOT_Y = 1.93;
const PRISM: [number, number] = [2.7, -2.1];
const YELLOW = "#ffc400";
const DARK = "#232b2f";

const INITIAL_POINTS: [number, number][] = [
  [2.4, 1.6],
  [-2.6, 1.9],
  [1.9, -2.3],
  [-2.5, -2.4],
  [3.4, 0.2],
];

/* --------------------------------------------------- webgl error boundary */
export class GLBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export const GLFallback = (
  <div className="absolute inset-0 blueprint-grid" aria-hidden>
    <div className="absolute inset-0 contour-lines" />
  </div>
);

/* --------------------------------------------------- contour lines (marching squares) */
function buildContours(levels: number, major: boolean) {
  const pos: number[] = [];
  const cell = SIZE / SEG;
  const half = SIZE / 2;
  const lo = -0.55;
  const step = 1.3 / levels;
  for (let l = 1; l < levels; l++) {
    if ((l % 5 === 0) !== major) continue;
    const lv = lo + l * step;
    for (let j = 0; j < SEG; j++) {
      for (let i = 0; i < SEG; i++) {
        const x0 = -half + i * cell;
        const z0 = -half + j * cell;
        const a = terrainH(x0, z0);
        const b = terrainH(x0 + cell, z0);
        const c = terrainH(x0 + cell, z0 + cell);
        const d = terrainH(x0, z0 + cell);
        const pts: number[] = [];
        if ((a < lv) !== (b < lv)) pts.push(x0 + (cell * (lv - a)) / (b - a), z0);
        if ((b < lv) !== (c < lv)) pts.push(x0 + cell, z0 + (cell * (lv - b)) / (c - b));
        if ((d < lv) !== (c < lv)) pts.push(x0 + (cell * (lv - d)) / (c - d), z0 + cell);
        if ((a < lv) !== (d < lv)) pts.push(x0, z0 + (cell * (lv - a)) / (d - a));
        if (pts.length >= 4) pos.push(pts[0], lv + 0.014, pts[1], pts[2], lv + 0.014, pts[3]);
        if (pts.length === 8) pos.push(pts[4], lv + 0.014, pts[5], pts[6], lv + 0.014, pts[7]);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  return g;
}

/* ------------------------------------------------------------------ terrain */
function Terrain({
  onPick,
  onHover,
}: {
  onPick: (p: RawPoint) => void;
  onHover: (v: THREE.Vector3 | null) => void;
}) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, terrainH(pos.getX(i), pos.getZ(i)));
    g.computeVertexNormals();
    return g;
  }, []);
  const minor = useMemo(() => buildContours(16, false), []);
  const major = useMemo(() => buildContours(16, true), []);

  return (
    <group>
      <mesh
        geometry={geo}
        receiveShadow
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          if (e.delta > 5) return; // it was a camera drag, not a pick
          onPick({ x: e.point.x, y: e.point.y, z: e.point.z });
        }}
        onPointerMove={(e) => {
          e.stopPropagation();
          onHover(e.point);
        }}
        onPointerOut={() => onHover(null)}
      >
        <meshStandardMaterial color="#161c1f" roughness={0.95} metalness={0.02} />
      </mesh>
      <lineSegments geometry={minor}>
        <lineBasicMaterial color={YELLOW} transparent opacity={0.17} depthWrite={false} />
      </lineSegments>
      <lineSegments geometry={major}>
        <lineBasicMaterial color={YELLOW} transparent opacity={0.44} depthWrite={false} />
      </lineSegments>
      <gridHelper args={[SIZE, SIZE, "#26312e", "#1a2226"]} position={[0, 0.005, 0]} />
    </group>
  );
}

/* ------------------------------------------------------------ graded site pad */
function SitePad() {
  const dashes = useMemo(() => {
    const arr: { p: [number, number, number]; r: number }[] = [];
    const n = 10;
    const step = (PAD * 2) / n;
    for (let i = 0; i < n; i++) {
      const t = -PAD + step * (i + 0.5);
      arr.push(
        { p: [t, 0.02, PAD], r: 0 },
        { p: [t, 0.02, -PAD], r: 0 },
        { p: [PAD, 0.02, t], r: Math.PI / 2 },
        { p: [-PAD, 0.02, t], r: Math.PI / 2 }
      );
    }
    return arr;
  }, []);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[PAD * 2, PAD * 2]} />
        <meshStandardMaterial color="#1a2023" roughness={0.93} metalness={0.02} />
      </mesh>
      {dashes.map((d, i) => (
        <mesh key={i} position={d.p} rotation={[0, d.r, 0]}>
          <boxGeometry args={[0.28, 0.012, 0.05]} />
          <meshBasicMaterial color={YELLOW} toneMapped={false} />
        </mesh>
      ))}
      {(
        [
          [-PAD, -PAD],
          [PAD, -PAD],
          [PAD, PAD],
          [-PAD, PAD],
        ] as [number, number][]
      ).map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.48, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.96, 6]} />
            <meshStandardMaterial color="#d9d4c5" roughness={0.6} />
          </mesh>
          <mesh position={[0.11, 0.9, 0]}>
            <boxGeometry args={[0.22, 0.12, 0.012]} />
            <meshBasicMaterial color={i % 2 ? "#ff6b1a" : YELLOW} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------- road */
function Road() {
  const { geo, dashes } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-16, 0, 6.4),
      new THREE.Vector3(-8, 0, 3.6),
      new THREE.Vector3(-0.6, 0, 4.7),
      new THREE.Vector3(6.4, 0, 3.3),
      new THREE.Vector3(12.5, 0, -1.2),
      new THREE.Vector3(17, 0, -5.5),
    ]);
    const N = 180;
    const W = 1.2;
    const pos: number[] = [];
    const idx: number[] = [];
    const ds: { p: [number, number, number]; ry: number }[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const p = curve.getPointAt(u);
      const t = curve.getTangentAt(u);
      const nx = -t.z;
      const nz = t.x;
      const ax = p.x + nx * W;
      const az = p.z + nz * W;
      const bx = p.x - nx * W;
      const bz = p.z - nz * W;
      pos.push(ax, terrainH(ax, az) + 0.07, az, bx, terrainH(bx, bz) + 0.07, bz);
      if (i < N) {
        const a = i * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
      if (i % 6 === 0 && i < N) {
        ds.push({ p: [p.x, terrainH(p.x, p.z) + 0.085, p.z], ry: Math.atan2(-t.z, t.x) });
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return { geo: g, dashes: ds };
  }, []);

  return (
    <group>
      <mesh geometry={geo}>
        <meshStandardMaterial
          color="#0e1113"
          roughness={0.92}
          side={THREE.DoubleSide}
          polygonOffset
          polygonOffsetFactor={-2}
        />
      </mesh>
      {dashes.map((d, i) => (
        <mesh key={i} position={d.p} rotation={[0, d.ry, 0]}>
          <boxGeometry args={[0.5, 0.012, 0.07]} />
          <meshBasicMaterial color="#f2efe6" transparent opacity={0.75} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------ total station */
function TotalStation({ aim }: { aim: THREE.Vector3 }) {
  const alidade = useRef<THREE.Group>(null);
  const scope = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const k = Math.min(1, delta * 5);
    const horiz = Math.hypot(aim.x, aim.z);
    let yawT = state.clock.elapsedTime * 0.3;
    let pitchT = -0.06;
    if (horiz > 0.7) {
      yawT = Math.atan2(-aim.z, aim.x);
      pitchT = THREE.MathUtils.clamp(Math.atan2(aim.y - PIVOT_Y, horiz), -0.95, 0.6);
    }
    const a = alidade.current;
    if (a) {
      const d = Math.atan2(Math.sin(yawT - a.rotation.y), Math.cos(yawT - a.rotation.y));
      a.rotation.y += d * k;
    }
    if (scope.current) scope.current.rotation.z += (pitchT - scope.current.rotation.z) * k;
  });

  return (
    <group>
      {/* tripod */}
      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a, i) => (
        <group key={i} rotation={[0, a, 0]}>
          <mesh position={[0.34, 0.74, 0]} rotation={[0, 0, -0.4]} castShadow>
            <cylinderGeometry args={[0.035, 0.05, 1.56, 8]} />
            <meshStandardMaterial color={i === 1 ? YELLOW : "#c99700"} roughness={0.5} metalness={0.35} />
          </mesh>
          <mesh position={[0.6, 0.05, 0]}>
            <coneGeometry args={[0.05, 0.14, 8]} />
            <meshStandardMaterial color="#3a4448" roughness={0.8} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.24, 0.09, 20]} />
        <meshStandardMaterial color="#31393d" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[0, 1.585, 0]} castShadow>
        <cylinderGeometry args={[0.155, 0.175, 0.08, 20]} />
        <meshStandardMaterial color={DARK} roughness={0.55} metalness={0.45} />
      </mesh>
      {[0, 2.1, 4.2].map((a) => (
        <mesh key={a} position={[Math.cos(a) * 0.16, 1.55, Math.sin(a) * 0.16]}>
          <cylinderGeometry args={[0.028, 0.028, 0.07, 10]} />
          <meshStandardMaterial color={YELLOW} roughness={0.4} metalness={0.5} />
        </mesh>
      ))}

      {/* rotating alidade — aims at the measured point */}
      <group ref={alidade} position={[0, 1.63, 0]}>
        <mesh position={[0, 0.06, 0]} castShadow>
          <boxGeometry args={[0.36, 0.12, 0.3]} />
          <meshStandardMaterial color={DARK} roughness={0.5} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <boxGeometry args={[0.365, 0.025, 0.305]} />
          <meshStandardMaterial color={YELLOW} emissive="#8a6a00" emissiveIntensity={0.3} roughness={0.35} metalness={0.3} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.155, 0.27, 0]} castShadow>
            <boxGeometry args={[0.055, 0.22, 0.16]} />
            <meshStandardMaterial color={DARK} roughness={0.5} metalness={0.4} />
          </mesh>
        ))}
        <mesh position={[0, 0.1, 0.158]}>
          <boxGeometry args={[0.2, 0.09, 0.012]} />
          <meshStandardMaterial color="#0a2a18" emissive="#35d97b" emissiveIntensity={0.9} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.1, -0.156]}>
          <boxGeometry args={[0.2, 0.09, 0.012]} />
          <meshStandardMaterial color="#11171a" roughness={0.6} />
        </mesh>

        {/* telescope (pitches up / down) */}
        <group ref={scope} position={[0, 0.3, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.075, 0.075, 0.62, 18]} />
            <meshStandardMaterial color="#2c3438" roughness={0.42} metalness={0.5} />
          </mesh>
          {[-0.2, 0.2].map((x) => (
            <mesh key={x} rotation={[0, 0, Math.PI / 2]} position={[x, 0, 0]}>
              <cylinderGeometry args={[0.082, 0.082, 0.035, 18]} />
              <meshStandardMaterial color={YELLOW} roughness={0.35} metalness={0.4} />
            </mesh>
          ))}
          <mesh position={[0.315, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <circleGeometry args={[0.055, 18]} />
            <meshStandardMaterial color="#bfe8ff" emissive="#7fc8f0" emissiveIntensity={1.4} roughness={0.15} metalness={0.6} />
          </mesh>
          <mesh position={[-0.345, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.055, 0.09, 14]} />
            <meshStandardMaterial color="#1a2023" roughness={0.5} />
          </mesh>
          <mesh position={[0.19, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.11, 0.11, 0.02, 24]} />
            <meshStandardMaterial color="#394247" roughness={0.4} metalness={0.5} />
          </mesh>
          <mesh position={[0.05, 0.095, 0]}>
            <boxGeometry args={[0.09, 0.02, 0.02]} />
            <meshStandardMaterial color={YELLOW} roughness={0.4} />
          </mesh>
        </group>

        <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.13, 0.022, 10, 24, Math.PI]} />
          <meshStandardMaterial color={DARK} roughness={0.5} metalness={0.4} />
        </mesh>
      </group>

      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.85, 28]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.4} depthWrite={false} />
      </mesh>

      <Html position={[0, 2.46, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
        <div
          dir="ltr"
          className="flex items-center gap-2 whitespace-nowrap border border-safety/60 bg-ink/85 px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.18em] text-safety backdrop-blur-sm"
        >
          <span className="blink-live inline-block size-1.5 rounded-full bg-safety" />
          TOTAL STATION · STA 0+000
        </div>
      </Html>
    </group>
  );
}

/* --------------------------------------------------------------- laser beam */
function Laser({ from, to }: { from: THREE.Vector3; to: THREE.Vector3 }) {
  const beam = useRef<THREE.Mesh>(null);
  const tip = useRef<THREE.Mesh>(null);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const dir = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const b = beam.current;
    const t = tip.current;
    if (!b || !t) return;
    dir.subVectors(to, from);
    const len = dir.length();
    b.position.copy(from).addScaledVector(dir, 0.5);
    b.scale.set(1, Math.max(0.001, len), 1);
    b.quaternion.setFromUnitVectors(up, dir.normalize());
    (b.material as THREE.MeshBasicMaterial).opacity = 0.5 + Math.sin(state.clock.elapsedTime * 8) * 0.16;
    t.position.copy(to);
  });

  return (
    <group>
      <mesh ref={beam}>
        <cylinderGeometry args={[0.007, 0.007, 1, 6, 1, true]} />
        <meshBasicMaterial
          color="#ffd75a"
          transparent
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={tip}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshBasicMaterial color={YELLOW} transparent opacity={0.9} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ---------------------------------------------------------------- prism pole */
function PrismPole({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} position={[0, 0.25 + i * 0.42, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.42, 8]} />
          <meshStandardMaterial color={i % 2 === 0 ? "#d43d2a" : "#e8e4d8"} roughness={0.55} />
        </mesh>
      ))}
      <group position={[0, 2.85, 0]}>
        <mesh>
          <boxGeometry args={[0.16, 0.16, 0.08]} />
          <meshStandardMaterial color={YELLOW} roughness={0.4} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <circleGeometry args={[0.05, 14]} />
          <meshStandardMaterial color="#ffe9a8" emissive="#ffdf7e" emissiveIntensity={1.6} />
        </mesh>
      </group>
      <Html position={[0, 3.2, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
        <span
          dir="ltr"
          className="whitespace-nowrap border border-paper/25 bg-ink/80 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold tracking-[0.16em] text-paper/90"
        >
          PRISM · 1.60 m
        </span>
      </Html>
    </group>
  );
}

/* ------------------------------------------------------------- survey stakes */
function Stake({ point }: { point: SurveyPoint }) {
  const beam = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const born = useRef(performance.now());

  useFrame(() => {
    const age = (performance.now() - born.current) / 1000;
    const b = beam.current;
    const r = ring.current;
    if (b) {
      b.scale.y = Math.min(1, age * 2.4);
      (b.material as THREE.MeshBasicMaterial).opacity = Math.max(0.22, 0.5 - age * 0.03);
    }
    if (r) {
      const p = (age % 2.2) / 2.2;
      r.scale.setScalar(0.35 + p * 1.8);
      (r.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - p);
    }
  });

  return (
    <group position={[point.x, point.y, point.z]}>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.018, 0.026, 0.44, 8]} />
        <meshStandardMaterial color="#d9d4c5" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.46, 0]}>
        <boxGeometry args={[0.09, 0.06, 0.09]} />
        <meshStandardMaterial color={YELLOW} emissive="#9a7400" emissiveIntensity={0.8} roughness={0.4} />
      </mesh>
      <mesh ref={beam} position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.006, 0.014, 2.4, 8, 1, true]} />
        <meshBasicMaterial color={YELLOW} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh ref={ring} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.42, 0.46, 40]} />
        <meshBasicMaterial color={YELLOW} transparent opacity={0.5} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <Html position={[0, 0.84, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
        <span
          dir="ltr"
          className="whitespace-nowrap border border-safety/50 bg-ink/85 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-safety"
        >
          PT-{String(point.no).padStart(3, "0")}
        </span>
      </Html>
    </group>
  );
}

/* ------------------------------------------------------------ hover marker */
function HoverMarker({ pos, active }: { pos: THREE.Vector3; active: RefObject<boolean> }) {
  const g = useRef<THREE.Group>(null);
  useFrame((state) => {
    const grp = g.current;
    if (!grp) return;
    grp.visible = active.current === true;
    if (grp.visible) {
      grp.position.copy(pos);
      grp.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 6) * 0.08);
    }
  });
  return (
    <group ref={g} visible={false}>
      <mesh>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshBasicMaterial color={YELLOW} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.6, 6]} />
        <meshBasicMaterial color={YELLOW} transparent opacity={0.7} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------- scene */
function SceneContent({ points, onPick }: { points: SurveyPoint[]; onPick: (p: RawPoint) => void }) {
  const world = useRef<THREE.Group>(null);
  const prismY = useMemo(() => terrainH(PRISM[0], PRISM[1]), []);
  const locked = useMemo(() => new THREE.Vector3(PRISM[0], prismY + 2.85, PRISM[1]), [prismY]);
  const aim = useMemo(() => new THREE.Vector3().copy(locked), [locked]);
  const beamTo = useMemo(() => new THREE.Vector3().copy(locked), [locked]);
  const pivot = useMemo(() => new THREE.Vector3(0, PIVOT_Y, 0), []);
  const hover = useMemo(() => new THREE.Vector3(), []);
  const hovering = useRef(false);

  const handlePick = (p: RawPoint) => {
    locked.set(p.x, p.y + 0.5, p.z);
    onPick(p);
  };

  useFrame((state, delta) => {
    if (world.current) {
      const w = world.current;
      w.rotation.y = THREE.MathUtils.lerp(w.rotation.y, state.pointer.x * 0.07, 0.04);
      w.position.y = THREE.MathUtils.lerp(w.position.y, state.pointer.y * 0.08, 0.04);
    }
    const target = hovering.current ? hover : locked;
    aim.lerp(target, Math.min(1, delta * 5));
    beamTo.lerp(target, Math.min(1, delta * 16));
  });

  return (
    <>
      <fog attach="fog" args={["#0d1012", 13, 31]} />
      <group ref={world}>
        <hemisphereLight args={["#e8e2d2", "#0f1518", 0.75]} />
        <directionalLight
          position={[7, 9, 5]}
          intensity={1.6}
          color="#fff3d6"
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
          shadow-camera-near={1}
          shadow-camera-far={30}
        />
        <directionalLight position={[-6, 4, -6]} intensity={0.45} color="#8fb4c9" />
        <pointLight position={[0.6, 3.4, 1.2]} intensity={16} distance={9} color={YELLOW} decay={2} />

        <Terrain
          onPick={handlePick}
          onHover={(v) => {
            hovering.current = v !== null;
            if (v) hover.copy(v);
          }}
        />
        <SitePad />
        <Road />
        <TotalStation aim={aim} />
        <Laser from={pivot} to={beamTo} />
        <PrismPole position={[PRISM[0], prismY, PRISM[1]]} />
        <HoverMarker pos={hover} active={hovering} />
        {points.map((p) => (
          <Stake key={p.id} point={p} />
        ))}
      </group>
    </>
  );
}

/* ------------------------------------------------------------ camera + controls */
function Rig() {
  const { size, camera } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const narrow = size.width < 768;
    cam.fov = narrow ? 44 : 38;
    cam.position.set(narrow ? 3.3 : 3.5, 2.75, narrow ? 6.2 : 6.3);
    if (narrow) cam.clearViewOffset();
    // shift the instrument toward the free (left) side of the RTL layout
    else cam.setViewOffset(size.width, size.height, size.width * 0.18, 0, size.width, size.height);
    cam.updateProjectionMatrix();
  }, [size, camera]);
  return null;
}

function Controls() {
  const ref = useRef<ComponentRef<typeof OrbitControls>>(null);
  useEffect(() => {
    // let vertical swipes scroll the page on touch devices
    if (ref.current?.domElement) ref.current.domElement.style.touchAction = "pan-y";
  }, []);
  return (
    <OrbitControls
      ref={ref}
      target={[-0.3, 1.0, 0]}
      enableZoom={false}
      enablePan={false}
      enableDamping
      dampingFactor={0.06}
      autoRotate
      autoRotateSpeed={0.32}
      minPolarAngle={1.05}
      maxPolarAngle={1.48}
    />
  );
}

export const initialStakes: SurveyPoint[] = INITIAL_POINTS.map(([x, z], i) => ({
  id: i + 1,
  no: i + 1,
  x,
  z,
  y: terrainH(x, z),
}));

/* ------------------------------------------------------------------ canvas */
export default function Scene3D({
  points,
  onPick,
}: {
  points: SurveyPoint[];
  onPick: (p: RawPoint) => void;
}) {
  return (
    <div className="scene-stage absolute inset-0" aria-hidden>
      <style>{`.scene-stage canvas{touch-action:pan-y!important}`}</style>
      <GLBoundary fallback={GLFallback}>
        <Canvas
          shadows
          dpr={[1, 1.6]}
          camera={{ position: [3.5, 2.75, 6.3], fov: 38, near: 0.2, far: 80 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          fallback={GLFallback}
          onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
        >
          <Rig />
          <SceneContent points={points} onPick={onPick} />
          <Controls />
        </Canvas>
      </GLBoundary>
    </div>
  );
}
