import { useEffect, useMemo, useState, type CSSProperties } from "react";
import * as THREE from "three";
import { Canvas, useThree as useThreeState, type ThreeEvent } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { cn } from "../utils/cn";
import { Reveal, useCopy } from "../hooks";
import { GLBoundary, GLFallback } from "./Scene3D";
import { SectionHead, SectionShell } from "./Section";
import { IconCheck, IconCopy } from "./Icons";

/* --------------------------------------------------------------- model */
type LayerId = "asphalt" | "base" | "subbase" | "fill";
type Layer = {
  id: LayerId;
  name: string;
  color: string;
  t: number;
  d1: number;
  d2: number;
  w1: number;
  w2: number;
  area: number;
  volume: number;
};
type Params = {
  length: number;
  width: number;
  asphalt: number;
  base: number;
  subbase: number;
  fill: number;
  slope: number;
};

/** the 3D block always shows a 26 m sample of the road */
const SHOW = 26;
const DEFAULTS: Params = { length: 1000, width: 10, asphalt: 10, base: 20, subbase: 25, fill: 80, slope: 1.5 };

const CONTROLS: { key: keyof Params; label: string; unit: string; min: number; max: number; step: number; dec: number }[] = [
  { key: "length", label: "طول الطريق", unit: "م", min: 100, max: 3000, step: 50, dec: 0 },
  { key: "width", label: "عرض الطريق", unit: "م", min: 6, max: 16, step: 0.5, dec: 1 },
  { key: "asphalt", label: "سماكة الأسفلت", unit: "سم", min: 5, max: 15, step: 1, dec: 0 },
  { key: "base", label: "طبقة الأساس", unit: "سم", min: 10, max: 30, step: 1, dec: 0 },
  { key: "subbase", label: "طبقة تحت الأساس", unit: "سم", min: 10, max: 40, step: 1, dec: 0 },
  { key: "fill", label: "ارتفاع جسم الطريق", unit: "سم", min: 0, max: 300, step: 5, dec: 0 },
  { key: "slope", label: "الميل الجانبي", unit: ": 1", min: 1, max: 3, step: 0.25, dec: 2 },
];

const fmt = (n: number, dec = 0) =>
  n.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });

/** V = (W1 + W2) / 2 × t × L  — average-end-area of one layer across the slope planes */
function computeLayers(p: Params): Layer[] {
  const defs: { id: LayerId; name: string; color: string; t: number }[] = [
    { id: "asphalt", name: "أسفلت سطحى", color: "#1b1f22", t: p.asphalt / 100 },
    { id: "base", name: "طبقة الأساس", color: "#79828a", t: p.base / 100 },
    { id: "subbase", name: "طبقة تحت الأساس", color: "#a89f8c", t: p.subbase / 100 },
    { id: "fill", name: "ردم جسم الطريق", color: "#a97d4a", t: p.fill / 100 },
  ];
  let d = 0;
  return defs.map((df) => {
    const d1 = d;
    const d2 = d + df.t;
    d = d2;
    const w1 = p.width + 2 * p.slope * d1;
    const w2 = p.width + 2 * p.slope * d2;
    const area = ((w1 + w2) / 2) * df.t;
    return { ...df, d1, d2, w1, w2, area, volume: area * p.length };
  });
}

/* --------------------------------------------------------------- 3D scene */
type Ctl = { target: THREE.Vector3; update: () => void };

function Rig({ radius, depth }: { radius: number; depth: number }) {
  const camera = useThreeCam();
  const size = useThreeSize();
  const controls = useThreeCtl();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const target = new THREE.Vector3(0, -depth * 0.4, 0);
    const half = Math.atan(Math.tan((cam.fov * Math.PI) / 360) * Math.min(1.9, size.width / Math.max(1, size.height)));
    const dist = THREE.MathUtils.clamp((radius / Math.sin(half)) * 0.9, 14, 120);
    const dir = cam.position.clone().sub(target);
    if (dir.lengthSq() < 1e-4) dir.set(0.6, 0.45, 0.75);
    dir.normalize();
    cam.position.copy(target).addScaledVector(dir, dist);
    if (controls) {
      controls.target.copy(target);
      controls.update();
    } else cam.lookAt(target);
  }, [camera, controls, size, radius, depth]);
  return null;
}

function useThreeCam() {
  return useThreeState((s) => s.camera);
}
function useThreeSize() {
  return useThreeState((s) => s.size);
}
function useThreeCtl() {
  return useThreeState((s) => s.controls) as unknown as Ctl | null;
}

function RoadScene({
  layers,
  selected,
  onSelect,
  labels,
}: {
  layers: Layer[];
  selected: LayerId | null;
  onSelect: (id: LayerId | null) => void;
  labels: boolean;
}) {
  const visible = useMemo(() => layers.filter((l) => l.t > 0.0001), [layers]);

  const built = useMemo(
    () =>
      visible.map((l) => {
        const sh = new THREE.Shape();
        sh.moveTo(-l.w1 / 2, -l.d1);
        sh.lineTo(l.w1 / 2, -l.d1);
        sh.lineTo(l.w2 / 2, -l.d2);
        sh.lineTo(-l.w2 / 2, -l.d2);
        sh.closePath();
        const g = new THREE.ExtrudeGeometry(sh, { depth: SHOW, bevelEnabled: false });
        return { l, g, e: new THREE.EdgesGeometry(g, 12) };
      }),
    [visible]
  );
  useEffect(
    () => () => {
      built.forEach((b) => {
        b.g.dispose();
        b.e.dispose();
      });
    },
    [built]
  );

  const depth = visible.length ? visible[visible.length - 1].d2 : 0.1;
  const bottomW = visible.reduce((m, l) => Math.max(m, l.w2), 4);
  const topW = visible.length ? visible[0].w1 : 8;
  const radius = Math.hypot(SHOW / 2, bottomW / 2) * 0.96 + depth * 0.25;

  const colors = useMemo(
    () => visible.map((l) => new THREE.Color(l.color).multiplyScalar(selected && selected !== l.id ? 0.5 : 1)),
    [visible, selected]
  );

  const callouts = useMemo(() => {
    let prev = -Infinity;
    const tx = bottomW / 2 + 1.2;
    return built.map(({ l }) => {
      const mid = -(l.d1 + l.d2) / 2;
      const y = Math.max(mid, prev + 1.3);
      prev = y;
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3((l.w1 + l.w2) / 4, mid, SHOW + 0.04),
        new THREE.Vector3(tx - 0.25, y, SHOW + 0.04),
      ]);
      return { l, y, geo };
    });
  }, [built, bottomW]);
  useEffect(
    () => () => {
      callouts.forEach((c) => c.geo.dispose());
    },
    [callouts]
  );

  const dashes = useMemo(() => {
    const arr: number[] = [];
    for (let z = 0.6; z < SHOW - 0.5; z += 2) arr.push(z);
    return arr;
  }, []);

  return (
    <>
      <fog attach="fog" args={["#0d1012", 45, 130]} />
      <hemisphereLight args={["#fff2d2", "#0e1316", 0.95]} />
      <directionalLight
        position={[14, 20, 10]}
        intensity={1.7}
        color="#fff3d6"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-camera-near={1}
        shadow-camera-far={80}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-12, 8, -10]} intensity={0.45} color="#8fb4c9" />

      {/* natural ground */}
      <mesh position={[0, -depth - 0.2, 0]} receiveShadow>
        <boxGeometry args={[150, 0.4, 150]} />
        <meshStandardMaterial color="#151b1e" roughness={1} />
      </mesh>
      <gridHelper args={[150, 150, "#2a3632", "#1b2326"]} position={[0, -depth + 0.004, 0]} />

      <group rotation={[0, Math.PI / 2, 0]} position={[-SHOW / 2, 0, 0]}>
        {built.map(({ l, g, e }, i) => (
          <group key={l.id}>
            <mesh
              geometry={g}
              castShadow
              receiveShadow
              onClick={(ev: ThreeEvent<MouseEvent>) => {
                ev.stopPropagation();
                onSelect(selected === l.id ? null : l.id);
              }}
              onPointerOver={(ev) => {
                ev.stopPropagation();
                document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                document.body.style.cursor = "";
              }}
            >
              <meshStandardMaterial
                color={colors[i]}
                emissive="#ffc400"
                emissiveIntensity={selected === l.id ? 0.26 : 0}
                roughness={0.88}
                metalness={0.03}
              />
            </mesh>
            <lineSegments geometry={e}>
              <lineBasicMaterial color="#f2efe6" transparent opacity={selected === l.id || !selected ? 0.9 : 0.35} />
            </lineSegments>
          </group>
        ))}

        {/* road markings on top */}
        {dashes.map((z) => (
          <mesh key={z} position={[0, 0.014, z]}>
            <boxGeometry args={[0.16, 0.012, 1]} />
            <meshBasicMaterial color="#ffc400" toneMapped={false} />
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * (topW / 2 - 0.45), 0.012, SHOW / 2]}>
            <boxGeometry args={[0.12, 0.01, SHOW]} />
            <meshBasicMaterial color="#f2efe6" transparent opacity={0.7} />
          </mesh>
        ))}
        {[5, 10, 15, 20].map((z) => (
          <mesh key={z} position={[0, 0.011, z]}>
            <boxGeometry args={[topW, 0.008, 0.07]} />
            <meshBasicMaterial color="#f2efe6" transparent opacity={0.3} />
          </mesh>
        ))}

        {/* layer callouts on the cut face */}
        {labels &&
          callouts.map((c) => (
            <group key={c.l.id}>
              <lineSegments geometry={c.geo}>
                <lineBasicMaterial
                  color={selected === c.l.id ? "#ffc400" : "#f2efe6"}
                  transparent
                  opacity={selected === c.l.id || !selected ? 0.95 : 0.4}
                />
              </lineSegments>
              <Html
                position={[bottomW / 2 + 1.2, c.y, SHOW + 0.04]}
                zIndexRange={[20, 0]}
                style={{ pointerEvents: "auto" }}
              >
                <button
                  type="button"
                  onClick={() => onSelect(c.l.id)}
                  className={cn(
                    "flex items-center gap-2 whitespace-nowrap border bg-ink/90 px-2.5 py-1.5 font-mono text-[11px] font-semibold tracking-wide backdrop-blur-sm transition-colors",
                    selected === c.l.id ? "border-safety text-safety" : "border-line text-paper hover:border-safety/60"
                  )}
                  style={{ transform: "translateY(-50%)" }}
                >
                  <span className="size-2.5" style={{ background: c.l.color, boxShadow: "0 0 0 1px rgba(242,239,230,0.4)" }} />
                  <span className="font-body text-[12px]">{c.l.name}</span>
                  <span dir="ltr">{fmt(c.l.t * 100)} cm</span>
                </button>
              </Html>
            </group>
          ))}
      </group>

      <Rig radius={radius} depth={depth} />
    </>
  );
}

/* ------------------------------------------------------------------ page section */
export default function RoadTool() {
  const [p, setP] = useState<Params>(DEFAULTS);
  const [selected, setSelected] = useState<LayerId | null>("asphalt");
  const [wide, setWide] = useState(false);
  const { copied, copy } = useCopy();

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const upd = () => setWide(mq.matches);
    upd();
    mq.addEventListener("change", upd);
    return () => mq.removeEventListener("change", upd);
  }, []);

  const layers = useMemo(() => computeLayers(p), [p]);
  const visible = layers.filter((l) => l.t > 0.0001);
  const pave = layers[0].volume + layers[1].volume + layers[2].volume;
  const sectionArea = layers.reduce((s, l) => s + l.area, 0);
  const sel = layers.find((l) => l.id === selected) ?? null;

  const tableRows = () => [
    ["البند", "الطبقة", "المعادلة", "الكمية", "الوحدة"],
    ...visible.map((l, i) => [String(i + 1), l.name, "(W1 + W2) / 2 × t × L", l.volume.toFixed(2), "م³"]),
  ];
  const copyTable = () => copy(tableRows().map((r) => r.join("\t")).join("\n"));
  const downloadCsv = () => {
    const csv = "\uFEFF" + tableRows().map((r) => r.map((v) => `"${v}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "BOQ-road-layers.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  return (
    <SectionShell id="road-tool" className="relative overflow-hidden">
      <div className="absolute inset-0 contour-lines" aria-hidden />
      <div className="relative">
        <SectionHead
          code="SHEET·D-01"
          sub="QUANTITY SHEET"
          title="حاسبة كميات طبقات الطريق"
          desc="حرّك المعطيات وشاهد المقطع العرضي والكميات تتغير لحظياً — كل رقم مكتوب بجانبه معادلته."
        />

        {/* ---------------- 3D stage */}
        <Reveal from="scale">
          <div className="relative isolate overflow-hidden border border-line bg-coal clip-plate">
            <div className="absolute inset-0 blueprint-grid opacity-70" aria-hidden />
            <div className="relative aspect-[4/3] sm:aspect-[16/9] lg:aspect-[2.2/1]">
              <GLBoundary fallback={GLFallback}>
                <Canvas
                  shadows
                  dpr={[1, 1.6]}
                  camera={{ position: [18, 13, 22], fov: 34, near: 0.5, far: 400 }}
                  gl={{ antialias: true, alpha: true }}
                  onPointerMissed={() => setSelected(null)}
                >
                  <RoadScene layers={layers} selected={selected} onSelect={setSelected} labels={wide} />
                  <OrbitControls
                    makeDefault
                    enableDamping
                    dampingFactor={0.08}
                    minPolarAngle={0.35}
                    maxPolarAngle={1.45}
                    minDistance={8}
                    maxDistance={130}
                    target={[0, -0.4, 0]}
                  />
                </Canvas>
              </GLBoundary>
            </div>
            <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-ink/80 to-transparent" aria-hidden />

            <div className="pointer-events-none absolute left-4 top-4 hidden items-center gap-2 border border-line bg-ink/85 px-3 py-2 text-[11.5px] text-fog backdrop-blur-sm sm:flex clip-plate-sm">
              <IconCheck className="size-3.5 text-safety" />
              اسحب للتدوير · العجلة للتقريب · انقر طبقة لتحديدها
            </div>
            <div className="pointer-events-none absolute right-4 top-4 border border-safety/40 bg-ink/85 px-3 py-2 font-mono text-[11px] tracking-wide text-safety backdrop-blur-sm clip-plate-sm">
              يُعرض {SHOW} م من أصل {fmt(p.length)} م
            </div>
            <div className="pointer-events-none absolute bottom-4 left-4 hidden border border-line bg-ink/85 px-3 py-2 font-mono text-[11px] text-paper backdrop-blur-sm sm:block clip-plate-sm">
              مساحة المقطع الكاملة: <span className="text-safety">{fmt(sectionArea, 2)}</span> م²
            </div>
          </div>
        </Reveal>

        {/* legend */}
        <div className="mt-4 flex flex-wrap gap-2">
          {visible.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setSelected(selected === l.id ? null : l.id)}
              className={cn(
                "flex items-center gap-2 border px-3 py-2 text-[12.5px] font-semibold transition-all clip-plate-sm",
                selected === l.id ? "border-safety bg-safety text-ink" : "border-line bg-steel/60 text-paper hover:border-safety/60"
              )}
            >
              <span className="size-2.5" style={{ background: l.color, boxShadow: "0 0 0 1px rgba(242,239,230,0.4)" }} />
              {l.name}
              <span className={cn("font-mono", selected === l.id ? "text-ink/70" : "text-fog")}>{fmt(l.t * 100)} سم</span>
            </button>
          ))}
        </div>

        {/* ---------------- inputs + results */}
        <div className="mt-6 grid gap-5 lg:grid-cols-12">
          {/* inputs */}
          <Reveal from="start" className="lg:col-span-5">
            <div className="border border-line bg-steel/40 p-5 clip-plate md:p-6">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="font-display text-base font-extrabold text-paper">المعطيات</h3>
                <button
                  type="button"
                  onClick={() => {
                    setP(DEFAULTS);
                    setSelected("asphalt");
                  }}
                  className="text-[12px] font-semibold text-fog underline-offset-4 transition-colors hover:text-safety hover:underline"
                >
                  استعادة الافتراضي
                </button>
              </div>
              <div className="space-y-5">
                {CONTROLS.map((c) => {
                  const v = p[c.key];
                  const pct = ((v - c.min) / (c.max - c.min)) * 100;
                  return (
                    <label key={c.key} className="block">
                      <span className="mb-0.5 flex items-center justify-between">
                        <span className="text-[13px] font-semibold text-paper">{c.label}</span>
                        <span className="font-mono text-[13px] font-bold text-safety" dir="ltr">
                          {fmt(v, c.dec)} <span className="text-[11px] font-medium text-fog">{c.unit}</span>
                        </span>
                      </span>
                      <input
                        type="range"
                        className="rt-range"
                        min={c.min}
                        max={c.max}
                        step={c.step}
                        value={v}
                        onChange={(e) => setP({ ...p, [c.key]: Number(e.target.value) })}
                        style={{ "--v": `${pct}%` } as CSSProperties}
                        aria-label={c.label}
                      />
                    </label>
                  );
                })}
              </div>
              <p className="mt-5 border-t border-line pt-4 text-[12px] leading-relaxed text-fog/80">
                المقطع ثابت على كامل الطول، والطبقات تمتد داخل مستويَي الميل الجانبي.
              </p>
            </div>
          </Reveal>

          {/* results */}
          <Reveal from="end" delay={120} className="lg:col-span-7">
            <div className="border border-line bg-steel/40 clip-plate">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
                <h3 className="font-display text-base font-extrabold text-paper">
                  جدول الكميات <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-safety">BOQ</span>
                </h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={copyTable}
                    className="flex items-center gap-1.5 border border-line bg-coal px-3 py-2 text-[12px] font-semibold text-paper transition-colors hover:border-safety hover:text-safety clip-plate-sm"
                  >
                    <IconCopy className="size-3.5" />
                    {copied ? "تم النسخ" : "نسخ الجدول"}
                  </button>
                  <button
                    type="button"
                    onClick={downloadCsv}
                    className="flex items-center gap-1.5 bg-safety px-3 py-2 text-[12px] font-bold text-ink transition-colors hover:bg-amber clip-plate-sm"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" className="size-3.5">
                      <path d="M12 4v11M7 11l5 5 5-5M4.5 20h15" />
                    </svg>
                    تنزيل CSV
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-start">
                  <thead>
                    <tr className="bg-safety text-[11.5px] font-bold text-ink">
                      <th className="px-3 py-2.5 text-start font-bold">#</th>
                      <th className="px-3 py-2.5 text-start font-bold">الطبقة</th>
                      <th className="px-3 py-2.5 text-start font-bold" dir="ltr">
                        W₁ — W₂ (م)
                      </th>
                      <th className="px-3 py-2.5 text-start font-bold">السماكة</th>
                      <th className="px-3 py-2.5 text-end font-bold">المساحة (م²)</th>
                      <th className="px-3 py-2.5 text-end font-bold">الكمية (م³)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((l, i) => (
                      <tr
                        key={l.id}
                        onClick={() => setSelected(selected === l.id ? null : l.id)}
                        className={cn(
                          "cursor-pointer border-b border-line/70 transition-colors",
                          selected === l.id ? "bg-safety/[0.12]" : "odd:bg-coal/50 hover:bg-steel"
                        )}
                      >
                        <td className="px-3 py-3 font-mono text-[12px] text-fog">{i + 1}</td>
                        <td className="px-3 py-3">
                          <span className="flex items-center gap-2 text-[13px] font-semibold text-paper">
                            <span
                              className="size-2.5 shrink-0"
                              style={{ background: l.color, boxShadow: "0 0 0 1px rgba(242,239,230,0.4)" }}
                            />
                            {l.name}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-end font-mono text-[12.5px] text-paper" dir="ltr">
                          {fmt(l.w1, 2)} — {fmt(l.w2, 2)}
                        </td>
                        <td className="px-3 py-3 text-end font-mono text-[12.5px] text-fog" dir="ltr">
                          {fmt(l.t * 100)} cm
                        </td>
                        <td className="px-3 py-3 text-end font-mono text-[12.5px] text-paper" dir="ltr">
                          {fmt(l.area, 3)}
                        </td>
                        <td className="px-3 py-3 text-end font-mono text-[14px] font-bold text-safety" dir="ltr">
                          {fmt(l.volume, 2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* live formula */}
              <div className="border-t border-line bg-coal/70 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold tracking-[0.25em] text-safety uppercase">Method of Measurement</span>
                  <span className="text-[11.5px] text-fog">طريقة الحساب</span>
                </div>
                {sel ? (
                  <p className="mt-3 font-mono text-[13px] leading-relaxed text-paper" dir="ltr">
                    V = (W₁ + W₂) ÷ 2 × t × L = ({fmt(sel.w1, 2)} + {fmt(sel.w2, 2)}) ÷ 2 × {fmt(sel.t, 2)} × {fmt(p.length)} ={" "}
                    <span className="font-bold text-safety">{fmt(sel.volume, 2)} m³</span>
                  </p>
                ) : (
                  <p className="mt-3 text-[13px] text-fog">انقر طبقة في الجدول أو في المجسم لعرض معادلتها بالأرقام.</p>
                )}
                <div className="mt-4 grid grid-cols-3 divide-x divide-x-reverse divide-line border-t border-line pt-4">
                  <div className="px-2 text-center">
                    <div className="font-mono text-base font-bold text-paper" dir="ltr">
                      {fmt(sectionArea, 2)}
                    </div>
                    <div className="mt-1 text-[11px] text-fog">مساحة المقطع (م²)</div>
                  </div>
                  <div className="px-2 text-center">
                    <div className="font-mono text-base font-bold text-paper" dir="ltr">
                      {fmt(pave)}
                    </div>
                    <div className="mt-1 text-[11px] text-fog">طبقات الرصف (م³)</div>
                  </div>
                  <div className="px-2 text-center">
                    <div className="font-mono text-base font-bold text-safety" dir="ltr">
                      {fmt(p.width * p.length)}
                    </div>
                    <div className="mt-1 text-[11px] text-fog">مساحة السطح الأسفلتي (م²)</div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        <p className="mt-5 max-w-3xl text-[12px] leading-relaxed text-fog/75">
          نموذج مبسّط لأغراض العرض: الكميات هندسية نظرية بلا معاملات انتفاش أو تراكم. في العمل الفعلي تُحسب الكميات من
          المقاطع الحقيقية بطريقة متوسط المساحات، وتُضاف المعاملات حسب المواصفات.
        </p>

        <style>{`
          .rt-range { -webkit-appearance: none; appearance: none; width: 100%; height: 26px; background: transparent; cursor: pointer; direction: rtl; }
          .rt-range:focus-visible { outline: 2px dashed #ffc400; outline-offset: 4px; }
          .rt-range::-webkit-slider-runnable-track { height: 6px; background: linear-gradient(to left, #ffc400 var(--v), #2b3438 var(--v)); }
          .rt-range::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 20px; height: 20px; margin-top: -7px; background: #ffc400; border: 4px solid #0d1012; box-shadow: 0 0 0 2px #ffc400; }
          .rt-range::-moz-range-track { height: 6px; background: #2b3438; }
          .rt-range::-moz-range-progress { height: 6px; background: #ffc400; }
          .rt-range::-moz-range-thumb { width: 12px; height: 12px; border-radius: 0; background: #ffc400; border: 4px solid #0d1012; box-shadow: 0 0 0 2px #ffc400; }
        `}</style>
      </div>
    </SectionShell>
  );
}
