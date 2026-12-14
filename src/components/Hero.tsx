import { useCallback, useEffect, useRef, useState } from "react";
import Scene3D, { initialStakes, type RawPoint, type SurveyPoint } from "./Scene3D";
import { profile } from "../data";
import { useCountUp, Reveal } from "../hooks";
import { IconArrow, IconBenchmark } from "./Icons";

/* --------------------------------------------------------- coordinate utils */
const f3 = (n: number) => n.toFixed(3);
const f2 = (n: number) => n.toFixed(2);
const grid = (p: RawPoint) => ({
  e: 46681.04 + p.x,
  n: 2763118 - p.z,
  z: 612.4 + p.y,
});

/* ---------------------------------------------------------------- cursor HUD */
function CursorHUD({ container }: { container: React.RefObject<HTMLElement | null> }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const move = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        setPos(null);
        return;
      }
      setPos({ x: e.clientX, y: e.clientY });
    };
    const leave = () => setPos(null);
    window.addEventListener("mousemove", move, { passive: true });
    el.addEventListener("mouseleave", leave);
    return () => {
      window.removeEventListener("mousemove", move);
      el.removeEventListener("mouseleave", leave);
    };
  }, [container]);

  if (!pos) return null;

  return (
    <div
      className="cursor-hud pointer-events-none fixed z-40"
      style={{ left: pos.x, top: pos.y, transform: "translate(-50%, -50%)" }}
      aria-hidden
    >
      <svg width="46" height="46" viewBox="0 0 46 46">
        <circle cx="23" cy="23" r="14" fill="none" stroke="#ffc400" strokeWidth="1" opacity="0.85" />
        <path d="M23 2v12M23 32v12M2 23h12M32 23h12" stroke="#ffc400" strokeWidth="1" opacity="0.85" />
        <circle cx="23" cy="23" r="1.6" fill="#ffc400" />
      </svg>
    </div>
  );
}

/* ---------------------------------------------------------------- live chip */
function LiveChip() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setTick((v) => v + 1), 1400);
    return () => window.clearInterval(t);
  }, []);
  const j = (amp: number) => ((tick * 7.31) % amp) - amp / 2;

  return (
    <div className="pointer-events-none flex flex-col gap-2">
      <div className="flex items-center gap-2.5 border border-line bg-ink/80 px-3 py-2 backdrop-blur-sm clip-plate-sm">
        <span className="blink-live size-2 rounded-full bg-ok" />
        <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-ok">RTK · FIXED</span>
      </div>
      <div className="hidden border border-line bg-ink/80 px-3 py-2.5 font-mono text-[11px] leading-relaxed tracking-wider text-fog backdrop-blur-sm sm:block clip-plate-sm">
        <div className="text-paper" dir="ltr">
          N 24°42′{f2(17.2 + j(0.6))}″
        </div>
        <div className="text-paper" dir="ltr">
          E 46°40′{f2(52.8 + j(0.8))}″
        </div>
        <div className="text-safety" dir="ltr">
          Z +{f2(612.64 + j(0.05))} m
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------- hero */
export default function Hero({ ready = true }: { ready?: boolean }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [points, setPoints] = useState<SurveyPoint[]>(initialStakes);
  const [log, setLog] = useState<SurveyPoint[]>([]);
  const count = useRef(initialStakes.length);

  const onPick = useCallback((p: RawPoint) => {
    count.current += 1;
    const no = count.current;
    const named: SurveyPoint = { id: Date.now() + no, no, x: p.x, y: p.y, z: p.z };
    setPoints((prev) => (prev.length >= 18 ? [...prev.slice(1), named] : [...prev, named]));
    setLog((prev) => [...prev.slice(-3), named]);
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="crosshair-zone relative overflow-hidden md:flex md:min-h-[100svh] md:flex-col"
    >
      {/* ---------- 3D stage: stacked block on mobile, full background on desktop */}
      <div className="relative isolate h-[52svh] min-h-[340px] max-h-[470px] overflow-hidden border-b border-line bg-gradient-to-b from-ink via-ink/20 to-ink md:absolute md:inset-0 md:h-auto md:max-h-none md:min-h-0 md:border-0">
        <Scene3D points={points} onPick={onPick} />

        {/* legibility layers (desktop) */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-[62%] bg-gradient-to-l from-ink/95 via-ink/45 to-transparent md:block"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-48 bg-gradient-to-t from-ink to-transparent md:block"
          aria-hidden
        />

        {/* scanline sweep */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <div className="scanline h-24 w-full bg-gradient-to-b from-transparent via-safety/[0.045] to-transparent" />
        </div>

        {/* watermark station number */}
        <div
          className="text-stroke pointer-events-none absolute bottom-20 left-4 hidden select-none font-mono text-[11rem] font-bold leading-none tracking-tighter opacity-60 lg:block"
          aria-hidden
        >
          0+000
        </div>

        <CursorHUD container={sectionRef} />

        {/* live readout */}
        <div className="pointer-events-none absolute left-4 top-20 md:left-8 md:top-28">
          <LiveChip />
        </div>

        {/* mobile: point counter */}
        <div className="pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 border border-line bg-ink/85 px-3.5 py-2 backdrop-blur-sm lg:hidden clip-plate-sm">
          <span className="pulse-dot size-2 rounded-full bg-safety" />
          <span className="text-[12px] font-semibold text-paper">
            {points.length} نقاط مرفوعة — انقر على الأرض لرفع نقطة
          </span>
        </div>

        {/* desktop: point log */}
        <div className="pointer-events-none absolute bottom-28 left-8 z-20 hidden w-64 lg:block" aria-live="polite">
          <div className="border border-line bg-ink/85 p-3.5 backdrop-blur-sm clip-plate-sm">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold tracking-[0.25em] text-safety uppercase">Point Log</span>
              <span className="text-[10.5px] text-fog">سجل النقاط</span>
            </div>
            <ul className="space-y-1.5 font-mono text-[10.5px] tracking-wide text-fog">
              {log.length === 0 && <li className="text-fog/60">— حرّك المؤشر: الجهاز يقيس موقعك —</li>}
              {log.map((p) => {
                const g = grid(p);
                return (
                  <li key={p.id} className="flex items-center justify-between gap-2" dir="ltr">
                    <span className="text-safety">PT-{String(p.no).padStart(3, "0")}</span>
                    <span>
                      E {f2(g.e)} · N {f2(g.n)}
                    </span>
                    <span className="text-paper">Z {f3(g.z)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="mt-2.5 flex items-center gap-2 border border-safety/30 bg-safety/10 px-3 py-2 clip-plate-sm">
            <span className="pulse-dot size-1.5 rounded-full bg-safety" />
            <span className="text-[11px] font-semibold text-safety">انقر على الأرض لرفع نقطة مساحية</span>
          </div>
        </div>
      </div>

      {/* ---------- copy */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-14 pt-8 md:flex md:flex-1 md:items-center md:px-8 md:pb-40 md:pt-32">
        {ready ? (
          <div className="max-w-2xl">
            <Reveal from="start">
              <div className="mb-6 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-2 bg-safety px-3 py-1.5 font-mono text-[10.5px] font-bold tracking-[0.14em] text-ink clip-plate-sm">
                  <IconBenchmark className="size-3.5" strokeWidth={2.4} />
                  {profile.name}
                </span>
                <span className="border border-line bg-ink/70 px-3 py-1.5 font-mono text-[10.5px] tracking-[0.14em] text-fog backdrop-blur-sm clip-plate-sm">
                  مساح مساحة وطرق · دفعة 2025 · KSA
                </span>
              </div>
            </Reveal>

            <h1 className="font-display font-black leading-[1.08]">
              <Reveal delay={100}>
                <span className="block text-[clamp(2.3rem,6vw,4.4rem)] text-paper">{profile.headline_a}</span>
              </Reveal>
              <Reveal delay={220}>
                <span className="relative mt-1 block text-[clamp(2.3rem,6vw,4.4rem)] text-safety">
                  {profile.headline_b}
                  <span className="absolute -bottom-3 right-0 h-[6px] w-4/5 bg-safety/90 clip-tab" aria-hidden />
                  <span className="absolute -bottom-3 right-[82%] h-[6px] w-[10%] bg-safety/40 clip-tab" aria-hidden />
                </span>
              </Reveal>
            </h1>

            <Reveal delay={330}>
              <p className="mt-8 max-w-xl text-[15px] leading-[1.9] text-fog md:text-base">{profile.subhead}</p>
            </Reveal>

            <Reveal delay={430}>
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <a
                  href="#projects"
                  className="btn-sweep group flex items-center gap-3 bg-safety px-7 py-4 font-display text-[15px] font-bold text-ink clip-plate transition-colors hover:bg-amber"
                >
                  شاهد نماذج الأعمال
                  <IconArrow className="size-4 transition-transform duration-300 group-hover:-translate-x-1" />
                </a>
                <a
                  href="#offer"
                  className="btn-sweep border border-paper/25 bg-ink/60 px-7 py-4 font-display text-[15px] font-bold text-paper backdrop-blur-sm clip-plate transition-all hover:border-safety hover:text-safety"
                >
                  أسبوع مرافقة بشروط واضحة
                </a>
              </div>
            </Reveal>

            <Reveal delay={520}>
              <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10.5px] tracking-[0.2em] text-fog/75">
                <span>DWG · XLSX · PDF</span>
                <span className="size-1 bg-safety/70" aria-hidden />
                <span dir="ltr">Total Station · Level · RTK</span>
                <span className="size-1 bg-safety/70" aria-hidden />
                <span>بدء فوري داخل المملكة</span>
              </div>
            </Reveal>
          </div>
        ) : (
          <div className="min-h-[440px] md:min-h-[500px]" />
        )}
      </div>

      {/* scroll cue */}
      <div className="absolute bottom-24 right-8 z-10 hidden flex-col items-center gap-2 md:flex">
        <span className="font-mono text-[9.5px] tracking-[0.35em] text-fog/70 [writing-mode:vertical-rl]">مرر للأسفل</span>
        <span className="relative h-14 w-px overflow-hidden bg-line">
          <span className="absolute inset-x-0 top-0 h-5 animate-[scrollcue_1.8s_ease-in-out_infinite] bg-safety" />
        </span>
      </div>

      <style>{`@keyframes scrollcue { 0% { transform: translateY(-120%);} 100% { transform: translateY(320%);} }`}</style>
    </section>
  );
}

/* ------------------------------------------------------------- stats board */
export function StatsBoard() {
  return (
    <div className="relative border-y border-line bg-coal">
      <div className="tape-ticks absolute inset-x-0 top-0 h-3 text-safety/60" aria-hidden />
      <div className="mx-auto grid w-full max-w-7xl grid-cols-2 divide-x divide-x-reverse divide-line lg:grid-cols-4">
        {profile.stats.map((s, i) => (
          <StatCell key={s.label} value={s.value} label={s.label} delay={i * 120} />
        ))}
      </div>
    </div>
  );
}

function StatCell({ value, label, delay }: { value: string; label: string; delay: number }) {
  const target = parseInt(value.replace(/,/g, ""), 10);
  const { ref, value: v } = useCountUp(Number.isFinite(target) ? target : 0, 1500 + delay);
  const isYear = target >= 1900;

  return (
    <div className="group relative px-6 py-9 text-center transition-colors duration-500 hover:bg-steel/50 md:py-11">
      <div className="font-mono text-[clamp(2.2rem,4.5vw,3.4rem)] font-bold leading-none text-paper transition-colors duration-500 group-hover:text-safety">
        <span ref={ref}>{v}</span>
        {!isYear && <span className="text-safety">+</span>}
      </div>
      <div className="mx-auto mt-3 h-1 w-8 bg-safety/70 transition-all duration-500 group-hover:w-14" aria-hidden />
      <div className="mt-3 text-[12.5px] font-medium leading-snug text-fog">{label}</div>
    </div>
  );
}
