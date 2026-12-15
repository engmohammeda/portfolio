import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  FileText,
  Handshake,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import {
  images,
  monthPlan,
  offer,
  sections,
  waLink,
  weekPlan,
  type PlanDay,
} from '../data';
import { EASE_REVEAL, Magnet, Reveal, RollButton, SectionHead } from './ui';

const TERM_ICONS = {
  calendar: Calendar,
  contract: FileText,
  clock: Clock,
  report: ClipboardCheck,
  decision: Handshake,
  dignity: Scale,
};

const GROUPS: { label: string; days: PlanDay[] }[] = [
  { label: 'الأسبوع 1 — التأقلم والمراجعة', days: monthPlan.slice(0, 7) },
  { label: 'الأسبوع 2 — المساحة الميدانية', days: monthPlan.slice(7, 14) },
  { label: 'الأسبوع 3 — الطرق والمناسيب', days: monthPlan.slice(14, 21) },
  { label: 'الأسبوع 4 — المكتب الفني والكميات', days: monthPlan.slice(21) },
];

export function Offer({ onRequest }: { onRequest: () => void }) {
  const [mode, setMode] = useState<'week' | 'month'>('week');
  const [day, setDay] = useState(0);
  const [faq, setFaq] = useState<number | null>(0);
  const stripRef = useRef<HTMLDivElement>(null);

  const plan = mode === 'week' ? weekPlan : monthPlan;
  const groups = mode === 'week' ? [{ label: 'أسبوع واحد', days: weekPlan }] : GROUPS;
  const current = plan[Math.min(day, plan.length - 1)];

  const switchMode = (m: 'week' | 'month') => {
    setMode(m);
    setDay(0);
    stripRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
  };

  const go = (d: number) => {
    const next = Math.min(plan.length - 1, Math.max(0, d));
    setDay(next);
    const strip = stripRef.current;
    const btn = strip?.querySelector<HTMLElement>(`[data-day="${next}"]`);
    if (!strip || !btn) return;
    const sr = strip.getBoundingClientRect();
    const r = btn.getBoundingClientRect();
    strip.scrollBy({
      left: r.left + r.width / 2 - (sr.left + sr.width / 2),
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="offer"
      className="sheet-light relative z-30 -mt-10 rounded-t-[36px] bg-paper pt-20 pb-28 text-ink sm:-mt-14 sm:rounded-t-[48px] sm:pt-28 sm:pb-36 lg:rounded-t-[60px] lg:pt-36 lg:pb-44"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* العرض الرئيسي */}
          <div className="lg:col-span-7">
            <SectionHead
              index="08"
              sub={sections.offer.sub}
              title={sections.offer.title}
              tone="light"
            />

            <Reveal delay={0.08} className="mt-7 max-w-2xl">
              <p className="text-base leading-[1.95] text-ink/80 sm:text-[17px]">
                {offer.pitch}
              </p>

              <div className="mt-7 flex items-start gap-3.5 rounded-2xl border border-ink/12 bg-white/80 p-5">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-safety text-ink">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <p className="font-display text-sm leading-[1.8] font-semibold text-ink sm:text-base">
                  {offer.dignity}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <RollButton
                  href={waLink('مرحباً محمد، لنبدأ الاتفاق بخصوص ')}
                  external
                  variant="dark"
                  size="lg"
                >
                  {offer.cta}
                </RollButton>
                <button
                  type="button"
                  onClick={onRequest}
                  className="inline-flex h-[60px] items-center justify-center rounded-full border border-ink/22 px-7 font-display text-sm font-semibold text-ink transition-colors hover:border-ink hover:bg-white/80 sm:text-[15px]"
                >
                  أرسل تفاصيل الوظيفة
                </button>
              </div>

              <p className="mt-4 text-xs text-ink-muted">{offer.footnote}</p>
            </Reveal>
          </div>

          {/* خوذة السلامة على قاعدة سوداء + الخطوات الثلاث */}
          <div className="lg:col-span-5">
            <Reveal delay={0.12}>
              <div className="overflow-hidden rounded-[30px] bg-black p-6 sm:rounded-[38px] sm:p-8">
                <Magnet padding={100} strength={16} className="mx-auto aspect-[4/3] max-w-[360px]">
                  <img
                    src={images.offerHelmet}
                    alt="خوذة سلامة هندسية"
                    loading="lazy"
                    className="h-full w-full object-contain mix-blend-lighten select-none"
                    draggable={false}
                  />
                </Magnet>
              </div>

              <ol className="relative mt-8 space-y-6 ps-10">
                <span
                  className="absolute start-[13px] top-3 bottom-3 w-px bg-ink/20"
                  aria-hidden="true"
                />
                {offer.steps.map((s, i) => (
                  <li key={s.title} className="relative">
                    <span className="mono absolute -start-10 top-0.5 grid h-7 w-7 place-items-center rounded-full bg-ink text-[11px] font-medium text-safety">
                      0{i + 1}
                    </span>
                    <span className="text-xs font-semibold text-ink-muted">{s.day}</span>
                    <h3 className="mt-0.5 font-display text-base font-bold text-ink">{s.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">{s.desc}</p>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </div>

        {/* الشروط الستة */}
        <div className="mt-20 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-24 lg:grid-cols-3">
          {offer.terms.map((t, i) => {
            const Icon = TERM_ICONS[t.icon as keyof typeof TERM_ICONS];
            return (
              <Reveal key={t.num} delay={(i % 3) * 0.06}>
                <div className="flex h-full flex-col rounded-[26px] border border-ink/10 bg-white/75 p-6 sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="mono text-3xl font-normal text-ink/30" dir="ltr">
                      {t.num}
                    </span>
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-ink text-safety">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-ink">{t.title}</h3>
                  <p className="mt-2 text-sm leading-[1.85] text-ink-muted">{t.body}</p>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* مستكشف الأيام */}
        <Reveal className="mt-16 lg:mt-20">
          <div className="rounded-[28px] border border-ink/12 bg-white p-6 sm:rounded-[38px] sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="micro-en text-ink-muted" dir="ltr">
                  DAY BY DAY
                </span>
                <h3 className="mt-1.5 font-display text-2xl font-bold text-ink sm:text-3xl">
                  استكشف فترة المرافقة يوماً بيوم
                </h3>
              </div>
              <div
                className="inline-flex rounded-full border border-ink/14 bg-paper p-1"
                role="group"
                aria-label="مدة المرافقة"
              >
                {(
                  [
                    { id: 'week', label: 'أسبوع واحد' },
                    { id: 'month', label: 'شهر كامل' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={mode === m.id}
                    onClick={() => switchMode(m.id)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                      mode === m.id ? 'bg-ink text-safety' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              ref={stripRef}
              dir="rtl"
              className="no-scrollbar mt-7 flex snap-x gap-6 overflow-x-auto pb-2"
            >
              {groups.map((g) => (
                <div key={g.label} className="shrink-0">
                  <p className="text-[11px] font-semibold text-ink-muted">{g.label}</p>
                  <div className="mt-2.5 flex gap-2">
                    {g.days.map((p) => {
                      const idx = plan.indexOf(p);
                      const active = idx === day;
                      return (
                        <button
                          key={p.day}
                          type="button"
                          data-day={idx}
                          aria-pressed={active}
                          onClick={() => setDay(idx)}
                          className={`w-28 shrink-0 snap-start rounded-2xl p-3.5 text-start transition-colors sm:w-32 ${
                            active
                              ? 'bg-ink text-fg'
                              : 'border border-ink/12 bg-paper/70 text-ink hover:border-ink/35'
                          }`}
                        >
                          <span
                            className={`mono block text-right text-[10px] ${
                              active ? 'text-safety' : 'text-ink-muted'
                            }`}
                            dir="ltr"
                          >
                            DAY {String(p.day).padStart(2, '0')}
                          </span>
                          <span className="mt-1.5 line-clamp-2 block text-xs font-semibold leading-snug">
                            {p.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${mode}-${current.day}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="mt-6 grid grid-cols-1 items-center gap-4 rounded-2xl bg-paper p-5 sm:grid-cols-12 sm:p-6"
              >
                <div className="flex items-baseline gap-3 sm:col-span-3">
                  <span className="mono text-4xl font-medium text-ink" dir="ltr">
                    {String(current.day).padStart(2, '0')}
                  </span>
                  <span className="text-xs text-ink-muted">من {plan.length} أيام</span>
                </div>
                <div className="sm:col-span-9">
                  <h4 className="font-display text-lg font-bold text-ink">{current.title}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{current.desc}</p>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-ink-muted">{offer.planNote}</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => go(day - 1)}
                  disabled={day === 0}
                  aria-label="اليوم السابق"
                  className="grid h-10 w-10 place-items-center rounded-full border border-ink/18 text-ink transition-colors hover:bg-ink hover:text-safety disabled:opacity-30"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => go(day + 1)}
                  disabled={day === plan.length - 1}
                  aria-label="اليوم التالي"
                  className="grid h-10 w-10 place-items-center rounded-full border border-ink/18 text-ink transition-colors hover:bg-ink hover:text-safety disabled:opacity-30"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>

        {/* المكاسب المتبادلة */}
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Reveal className="rounded-[28px] border border-ink/12 bg-white p-7 sm:p-9">
            <h3 className="font-display text-xl font-bold text-ink sm:text-2xl">
              {offer.companyTitle}
            </h3>
            <ul className="mt-6 space-y-3.5">
              {offer.companyGains.map((g) => (
                <li
                  key={g}
                  className="flex items-start gap-3 text-sm leading-relaxed text-ink/85 sm:text-base"
                >
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-ink" />
                  {g}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal
            delay={0.08}
            className="rounded-[28px] bg-ink p-7 text-fg sm:p-9"
          >
            <h3 className="font-display text-xl font-bold text-fg sm:text-2xl">
              {offer.meTitle}
            </h3>
            <ul className="mt-6 space-y-3.5">
              {offer.meGains.map((g) => (
                <li
                  key={g}
                  className="flex items-start gap-3 text-sm leading-relaxed text-fg/82 sm:text-base"
                >
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-safety" />
                  {g}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* الأسئلة الشائعة */}
        <div className="mt-16 grid grid-cols-1 gap-8 border-t border-ink/12 pt-14 lg:mt-20 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <h3 className="font-display text-2xl leading-[1.4] font-bold text-ink sm:text-3xl">
                أسئلة يجيب عليها الاتفاق قبل أن تسأل
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                الشروط مكتوبة قبل البدء — لا مفاجآت ولا تمديد تلقائي.
              </p>
            </Reveal>
          </div>
          <div className="divide-y divide-ink/14 border-y border-ink/14 lg:col-span-7">
            {offer.faqs.map((f, i) => {
              const isOpen = faq === i;
              return (
                <div key={f.q}>
                  <button
                    type="button"
                    onClick={() => setFaq(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 py-5 text-start"
                  >
                    <span className="font-display text-base font-semibold text-ink sm:text-lg">
                      {f.q}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-ink transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: EASE_REVEAL }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 text-sm leading-[1.85] text-ink-muted sm:text-base">
                          {f.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
