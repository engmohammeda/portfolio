import { useEffect, useState } from "react";
import { cn } from "../utils/cn";
import { IconStation } from "./Icons";

const LINES = [
  { at: 18, label: "GNSS LINK", state: "FIXED" },
  { at: 46, label: "TOTAL STATION", state: "READY" },
  { at: 74, label: "BENCHMARK", state: "SET" },
];

/** Branded boot screen — always ends (time based, with a hard safety timeout). */
export default function Preloader({ onLeave, onDone }: { onLeave: () => void; onDone: () => void }) {
  const [n, setN] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    let raf = 0;
    let t1 = 0;
    let t2 = 0;
    let done = false;

    const finish = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      setN(100);
      setLeaving(true);
      onLeave();
      t1 = window.setTimeout(() => {
        document.body.style.overflow = prevOverflow;
        onDone();
      }, 760);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onDone();
      return;
    }

    document.body.style.overflow = "hidden";
    const t0 = performance.now();
    const DUR = 1450;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / DUR);
      setN(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else finish();
    };
    raf = requestAnimationFrame(tick);
    t2 = window.setTimeout(finish, 3500);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-ink transition-transform duration-[760ms] ease-[cubic-bezier(0.76,0,0.24,1)]",
        leaving && "-translate-y-full"
      )}
    >
      <div className="blueprint-grid absolute inset-0 opacity-70" aria-hidden />
      <div className="absolute inset-x-0 top-0 h-2 hazard-solid" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 h-2 hazard-solid" aria-hidden />

      <div className="relative w-[min(88vw,420px)]">
        <div className="flex items-center gap-4">
          <span className="grid size-14 place-items-center bg-safety text-ink clip-plate">
            <IconStation className="size-8" />
          </span>
          <div>
            <div className="font-display text-xl font-extrabold text-paper">محمد البخيتي</div>
            <div className="mt-1 font-mono text-[10px] tracking-[0.3em] text-safety" dir="ltr">
              LAND · ROAD SURVEYOR
            </div>
          </div>
        </div>

        <div className="mt-10 flex items-end justify-between">
          <span className="font-display text-base font-bold text-paper">جارٍ ضبط المرجع الأول</span>
          <span className="font-mono text-4xl font-bold leading-none text-safety" dir="ltr">
            {n}%
          </span>
        </div>

        <div className="relative mt-4 h-2.5 w-full overflow-hidden bg-steel">
          <div
            className="hazard-solid absolute inset-y-0 right-0 transition-[width] duration-150 ease-out"
            style={{ width: `${n}%` }}
          />
          <span
            className="absolute inset-y-0 w-1 bg-paper transition-[right] duration-150 ease-out"
            style={{ right: `calc(${n}% - 2px)` }}
          />
        </div>

        <ul className="mt-6 space-y-2 font-mono text-[11px] tracking-[0.14em]">
          {LINES.map((l) => (
            <li
              key={l.label}
              className={cn("flex items-center justify-between transition-opacity duration-300", n >= l.at ? "opacity-100" : "opacity-25")}
              dir="ltr"
            >
              <span className="text-fog">{l.label}</span>
              <span className={n >= l.at ? "text-ok" : "text-fog/50"}>{n >= l.at ? l.state : "····"}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
