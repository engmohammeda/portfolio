import { useEffect, useRef } from "react";
import { cn } from "../utils/cn";
import { journey, sections } from "../data";
import { Reveal } from "../hooks";
import { SectionHead, SectionShell } from "./Section";
import { IconBenchmark, IconPulse } from "./JourneyIcons";

/** the yellow centreline fills as the alignment scrolls into view */
function ScrollRoadLine({ className }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    const f = fill.current;
    if (!el || !f) return;
    let raf = 0;
    const update = () => {
      const section = el.closest("section");
      if (!section) return;
      const r = section.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const p = (vh * 0.72 - r.top) / (r.height * 0.85);
      f.style.height = `${Math.max(0, Math.min(1, p)) * 100}%`;
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={box} className={className} aria-hidden>
      <div ref={fill} className="road-dash absolute inset-x-0 top-0" />
    </div>
  );
}

export default function Journey() {
  return (
    <SectionShell id="journey" className="relative overflow-hidden bg-coal">
      <div className="absolute inset-0 blueprint-grid opacity-40" aria-hidden />
      <div className="relative">
        <SectionHead code="SEC·05" sub={sections.journey.sub} title={sections.journey.title} desc={sections.journey.desc} />

        <div className="relative">
          {/* road centreline */}
          <div className="absolute bottom-6 right-[22px] top-6 w-[3px] md:right-1/2 md:translate-x-1/2" aria-hidden>
            <div className="h-full w-full bg-line" />
            <ScrollRoadLine className="absolute inset-0" />
          </div>

          <ol className="space-y-12 md:space-y-16">
            {journey.map((st, i) => {
              const isNow = st.kind === "now";
              const side = i % 2 === 0 ? "md:ml-auto" : "md:mr-auto";
              return (
                <li key={st.station} className="relative">
                  <Reveal from="scale" className="absolute right-0 top-1 z-10 md:right-1/2 md:translate-x-1/2">
                    <div
                      className={cn(
                        "grid size-11 place-items-center border-2 bg-ink transition-colors md:size-12",
                        isNow ? "border-safety" : "border-fog/40"
                      )}
                      style={{ transform: "rotate(45deg)" }}
                    >
                      <span style={{ transform: "rotate(-45deg)" }} className="grid place-items-center">
                        {isNow ? <IconPulse className="size-5 text-safety" /> : <IconBenchmark className="size-5 text-fog" />}
                      </span>
                    </div>
                  </Reveal>

                  <Reveal
                    delay={120}
                    from={i % 2 === 0 ? "start" : "end"}
                    className={cn("pr-16 md:w-[calc(50%-52px)] md:pr-0", side)}
                  >
                    <article
                      className={cn(
                        "group relative border bg-steel/40 p-6 clip-plate transition-all duration-500 hover:-translate-y-1 md:p-7",
                        isNow ? "border-safety/60 shadow-[0_0_44px_-14px_rgba(255,196,0,0.4)]" : "border-line hover:border-safety/40"
                      )}
                    >
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className={cn(
                            "px-2.5 py-1 font-mono text-[11px] font-bold tracking-widest clip-plate-sm",
                            isNow ? "bg-safety text-ink" : "bg-plate text-safety"
                          )}
                        >
                          {st.station}
                        </span>
                        <span className="font-mono text-[11px] tracking-widest text-fog">{st.period}</span>
                        {isNow && (
                          <span className="flex items-center gap-1.5 border border-safety/40 bg-safety/10 px-2.5 py-1 text-[11px] font-bold text-safety clip-plate-sm">
                            <span className="pulse-dot size-1.5 rounded-full bg-safety" />
                            أنت هنا
                          </span>
                        )}
                      </div>
                      <h3 className="mt-4 font-display text-lg font-extrabold leading-snug text-paper md:text-xl">{st.title}</h3>
                      <p className="mt-3 text-[13.5px] leading-[1.95] text-fog">{st.description}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {st.points.map((pt) => (
                          <span key={pt} className="border border-line bg-coal px-2.5 py-1 font-mono text-[11px] tracking-wide text-paper/85 clip-plate-sm">
                            {pt}
                          </span>
                        ))}
                      </div>
                      {isNow && (
                        <a
                          href="#contact"
                          className="mt-5 inline-block bg-safety px-5 py-2.5 text-[13px] font-bold text-ink transition-colors hover:bg-amber clip-plate-sm"
                        >
                          لنبدأ من هذه المحطة
                        </a>
                      )}
                    </article>
                  </Reveal>
                </li>
              );
            })}
          </ol>

          <div className="relative mt-12 flex justify-start pr-2 md:justify-center md:pr-0">
            <div className="hazard-solid h-3 w-28" aria-hidden />
          </div>
          <p className="mt-4 text-center font-mono text-[10.5px] tracking-[0.25em] text-fog/70">
            <span dir="ltr">END OF ALIGNMENT — NEXT STATION: YOUR SITE</span>
          </p>
        </div>
      </div>
    </SectionShell>
  );
}
