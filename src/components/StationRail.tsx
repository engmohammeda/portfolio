import { useEffect, useState } from "react";
import { cn } from "../utils/cn";
import { useScrollProgress } from "../hooks";

/** Fixed ruler on the far side of the page: every section is a station on the alignment. */
const STATIONS = [
  { href: "#offer", code: "SEC·01", label: "فترة المرافقة" },
  { href: "#tracks", code: "SEC·02", label: "المسارات الأربعة" },
  { href: "#road-tool", code: "D·01", label: "حاسبة كميات الطرق" },
  { href: "#projects", code: "SEC·03", label: "نماذج الأعمال" },
  { href: "#instruments", code: "SEC·04", label: "عدة الميدان" },
  { href: "#journey", code: "SEC·05", label: "خط السير" },
  { href: "#profile", code: "SEC·06", label: "الملف المهني" },
  { href: "#services", code: "SEC·07", label: "الخدمات" },
  { href: "#contact", code: "SEC·08", label: "تواصل" },
];

export default function StationRail() {
  const { progress } = useScrollProgress();
  const [active, setActive] = useState("");
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(`#${e.target.id}`);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    for (const s of STATIONS) {
      const el = document.getElementById(s.href.slice(1));
      if (el) io.observe(el);
    }
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.55);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <nav
      aria-label="شريط الأقسام"
      className={cn(
        "fixed left-6 top-1/2 z-40 hidden -translate-y-1/2 transition-all duration-700 2xl:block",
        pastHero ? "translate-x-0 opacity-100" : "translate-x-[-16px] opacity-0"
      )}
    >
      <div className="relative flex flex-col">
        {/* moving prism cursor */}
        <span
          className="pointer-events-none absolute -left-[5px] size-2.5 rotate-45 bg-safety shadow-[0_0_0_4px_rgba(255,196,0,0.18)] transition-[top] duration-200 ease-out"
          style={{ top: `calc(${(progress * 100).toFixed(2)}% - 5px)` }}
          aria-hidden
        />
        {STATIONS.map((s) => {
          const on = active === s.href;
          return (
            <a
              key={s.href}
              href={s.href}
              aria-label={s.label}
              aria-current={on ? "true" : undefined}
              className="group flex h-9 items-center"
            >
              <span
                className={cn(
                  "relative block h-px transition-all duration-300",
                  on ? "w-7 bg-safety" : "w-3.5 bg-fog/40 group-hover:w-6 group-hover:bg-safety/70"
                )}
                aria-hidden
              />
              <span
                className={cn(
                  "mr-2 font-mono text-[10.5px] tracking-[0.16em] transition-colors duration-300",
                  on ? "text-safety" : "text-fog/60 group-hover:text-paper"
                )}
                dir="ltr"
              >
                {s.code}
              </span>
              <span
                className={cn(
                  "overflow-hidden whitespace-nowrap text-[12px] font-medium transition-all duration-500",
                  on ? "max-w-44 opacity-100" : "max-w-0 opacity-0 group-hover:max-w-44 group-hover:opacity-100",
                  on ? "text-paper" : "text-fog"
                )}
              >
                {s.label}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
