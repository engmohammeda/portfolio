import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { journey, sections } from '../data';
import { Reveal, SectionHead } from './ui';

const NODE_Y = [128, 98, 62, 28];
const PROFILE = 'M1064 128C960 128 860 98 760 98S560 62 456 62 256 28 152 28';

export function Journey() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 82%', 'end 52%'],
  });
  const draw = useTransform(scrollYProgress, [0, 1], [1, 0]);

  return (
    <section
      id="journey"
      className="relative z-20 border-t border-white/8 bg-obsidian-soft pt-20 pb-28 sm:pt-28 sm:pb-36 lg:pb-44"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <SectionHead
          index="07"
          sub={sections.journey.sub}
          title={sections.journey.title}
          desc={sections.journey.desc}
        />

        <div ref={ref} className="relative mt-14 ps-7 lg:ps-0">
          {/* المقطع الطولي يُرسم مع التمرير */}
          <svg
            className="pointer-events-none absolute inset-x-0 top-0 hidden h-40 w-full lg:block"
            viewBox="0 0 1216 160"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="jr-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#FFD100" stopOpacity="0.16" />
                <stop offset="1" stopColor="#FFD100" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${PROFILE}V160H1064Z`} fill="url(#jr-grad)" />
            <path d={PROFILE} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.4" />
            <motion.path
              d={PROFILE}
              fill="none"
              stroke="#FFD100"
              strokeWidth="2.2"
              pathLength={1}
              strokeDasharray="1 1"
              style={{ strokeDashoffset: draw }}
            />
          </svg>

          {/* خط زمني رأسي للجوال */}
          <span
            className="absolute start-[7px] top-3 bottom-3 w-px bg-white/18 lg:hidden"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
            {journey.map((s, i) => {
              const isNow = s.kind === 'now';
              return (
                <Reveal key={s.id} delay={i * 0.08} className="relative flex flex-col">
                  <span
                    className={`absolute -start-[25px] top-8 h-2.5 w-2.5 rounded-full lg:hidden ${
                      isNow ? 'bg-safety' : 'bg-white/40'
                    }`}
                    aria-hidden="true"
                  />

                  <div className="relative hidden h-40 shrink-0 lg:block">
                    <span
                      className={`mono absolute left-1/2 -translate-x-1/2 text-[11px] ${
                        isNow ? 'text-safety' : 'text-muted'
                      }`}
                      style={{ top: NODE_Y[i] - 30 }}
                      dir="ltr"
                    >
                      {s.station}
                    </span>
                    <span
                      className={`absolute left-1/2 block h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 ${
                        isNow
                          ? 'border-safety bg-safety shadow-[0_0_0_6px_rgba(255,209,0,0.18)]'
                          : 'border-safety bg-obsidian-soft'
                      }`}
                      style={{ top: NODE_Y[i] - 7 }}
                    />
                    <span
                      className="absolute left-1/2 w-px -translate-x-1/2 bg-white/16"
                      style={{ top: NODE_Y[i] + 10, height: 160 - NODE_Y[i] - 10 }}
                    />
                  </div>

                  <article
                    className={`flex flex-1 flex-col rounded-[24px] border p-6 ${
                      isNow
                        ? 'border-safety/45 bg-surface'
                        : 'border-white/10 bg-surface/75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="mono text-[11px] text-safety lg:hidden" dir="ltr">
                        {s.station}
                      </span>
                      <span className="text-xs text-muted">{s.period}</span>
                      {isNow && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-safety/14 px-2.5 py-0.5 text-[11px] font-semibold text-safety">
                          <span className="h-1.5 w-1.5 rounded-full bg-safety animate-dot" />
                          الآن
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold leading-snug text-fg">
                      {s.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-[1.8] text-muted">{s.description}</p>
                    <ul className="mt-auto flex flex-wrap gap-1.5 pt-5">
                      {s.points.map((pt) => (
                        <li
                          key={pt}
                          className="rounded-full border border-white/10 px-2.5 py-0.5 text-[11px] text-fg/75"
                        >
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
