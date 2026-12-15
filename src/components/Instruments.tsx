import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BadgeCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { instruments, sections } from '../data';
import { EASE_REVEAL, Reveal, SectionHead } from './ui';

export function Instruments() {
  const [active, setActive] = useState(0);
  const lockRef = useRef(false);
  const startXRef = useRef<number | null>(null);
  const n = instruments.length;

  const go = (dir: number) => {
    if (lockRef.current) return;
    lockRef.current = true;
    setActive((a) => (a + dir + n) % n);
    window.setTimeout(() => {
      lockRef.current = false;
    }, 520);
  };

  const select = (idx: number) => {
    if (idx === active || lockRef.current) return;
    setActive(idx);
  };

  const current = instruments[active];

  return (
    <section
      id="instruments"
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="الأجهزة المساحية"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(1);
        if (e.key === 'ArrowRight') go(-1);
      }}
      onPointerDown={(e) => {
        startXRef.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (startXRef.current !== null) {
          const dx = e.clientX - startXRef.current;
          if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
        }
        startXRef.current = null;
      }}
      className="relative overflow-hidden bg-black pt-10 pb-28 outline-none sm:pb-36 lg:pb-44"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHead
            index="03"
            sub={sections.instruments.sub}
            title={sections.instruments.title}
            desc={sections.instruments.desc}
          />
          <Reveal delay={0.1} className="flex items-center gap-3">
            <span className="mono text-xs text-muted" dir="ltr">
              0{active + 1} / 0{n}
            </span>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="الجهاز السابق"
              className="grid h-12 w-12 place-items-center rounded-full border border-white/18 text-fg transition-all duration-200 hover:scale-105 hover:border-safety hover:text-safety"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="الجهاز التالي"
              className="grid h-12 w-12 place-items-center rounded-full border border-white/18 text-fg transition-all duration-200 hover:scale-105 hover:border-safety hover:text-safety"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          </Reveal>
        </div>

        {/* مسرح معرض العمق */}
        <div className="isolate relative mt-10 h-[310px] w-full sm:h-[390px] lg:h-[450px]">
          {/* الكلمة الشفافة الخلفية باسم الجهاز */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
          >
            <AnimatePresence mode="wait">
              <motion.span
                key={current.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.45, ease: EASE_REVEAL }}
                className="mono text-[clamp(3.2rem,13vw,12rem)] leading-none font-medium tracking-[-0.04em] whitespace-nowrap text-white/[0.045]"
                dir="ltr"
              >
                {current.nameEn}
              </motion.span>
            </AnimatePresence>
          </div>

          {instruments.map((inst, i) => {
            const off = (i - active + n) % n;
            const role = off === 0 ? 'center' : off === 1 ? 'left' : 'right';
            return (
              <button
                key={inst.id}
                type="button"
                data-role={role}
                onClick={() => select(i)}
                aria-label={`عرض ${inst.name}`}
                aria-pressed={off === 0}
                className="dc-item h-[88%] w-[260px] bg-transparent p-0 sm:w-[340px] lg:w-[400px]"
              >
                <img
                  src={inst.image}
                  alt={inst.name}
                  className="h-full w-full object-contain object-center select-none"
                  draggable={false}
                />
              </button>
            );
          })}
        </div>

        {/* بيانات الجهاز النشط */}
        <div className="mx-auto mt-8 max-w-2xl text-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: EASE_REVEAL }}
            >
              <span className="mono text-xs text-safety" dir="ltr">
                {current.code} · {current.nameEn}
              </span>
              <h3 className="mt-2 font-display text-2xl font-bold text-fg sm:text-3xl">
                {current.name}
              </h3>
              <p className="mt-3 text-sm leading-[1.85] text-muted sm:text-base">
                {current.description}
              </p>
              <ul className="mt-5 flex flex-wrap items-center justify-center gap-2">
                {current.specs.map((s) => (
                  <li
                    key={s}
                    className="rounded-full border border-white/14 bg-white/[0.03] px-4 py-1.5 text-xs font-medium text-fg/85"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>

          {/* نقاط التنقل + شارة التدريب */}
          <div className="mt-7 flex flex-col items-center gap-4">
            <div className="flex items-center gap-2">
              {instruments.map((inst, i) => (
                <button
                  key={inst.id}
                  type="button"
                  onClick={() => select(i)}
                  aria-label={inst.name}
                  aria-current={i === active}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === active ? 'w-8 bg-safety' : 'w-2 bg-white/25 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>
            <p className="inline-flex items-center gap-2 text-xs text-muted">
              <BadgeCheck className="h-4 w-4 text-safety" />
              تدربت عليه عملياً — دورة الشهر المكثفة · شهر كامل · مختلف الأجهزة
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
