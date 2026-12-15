import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpLeft, Eye, EyeOff, FileText, Plus } from 'lucide-react';
import {
  sections,
  serviceSteps,
  services,
  servicesNote,
  tracks,
  type Track,
  type TrackId,
} from '../data';
import { EASE_REVEAL, Reveal, RollButton, SectionHead } from './ui';

const PTS: [number, number][] = [
  [70, 90], [130, 60], [205, 105], [280, 70], [330, 130], [95, 175],
  [170, 215], [250, 185], [320, 235], [70, 270], [140, 320], [225, 300],
  [300, 335], [200, 160],
];
const STATIONS: [number, number, string][] = [
  [40, 309, '0+000'], [122, 259, '0+100'], [200, 205, '0+200'],
  [279, 147, '0+300'], [362, 91, '0+400'],
];
const BARS: [string, number][] = [
  ['01', 230], ['02', 170], ['03', 255], ['04', 120], ['05', 200],
];
const COLS: [number, number][] = [
  [0, 0], [60, 0], [120, 0], [190, 0], [0, 70], [60, 70],
  [120, 70], [190, 70], [0, 130], [60, 130], [120, 130], [190, 130],
];

function LayerArt({ kind }: { kind: Track['icon'] }) {
  if (kind === 'survey') {
    return (
      <svg viewBox="0 0 400 400" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" direction="ltr">
        <g opacity="0.16" strokeWidth="0.8">
          {[80, 160, 240, 320].map((v) => (
            <g key={v}>
              <path d={`M${v} 20V380`} />
              <path d={`M20 ${v}H380`} />
            </g>
          ))}
        </g>
        {PTS.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r="4.5" />
            <path d="M-9 0H-4.5M4.5 0H9M0 -9V-4.5M0 4.5V9" strokeWidth="1" />
          </g>
        ))}
        <g transform="translate(300 110)">
          <path d="M0 -13L12 9H-12Z" strokeWidth="1.8" />
          <path d="M-15 13H15" strokeWidth="1" />
          <text y="-20" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="currentColor" stroke="none">
            BM 12.40
          </text>
        </g>
      </svg>
    );
  }
  if (kind === 'roads') {
    return (
      <svg viewBox="0 0 400 400" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" direction="ltr">
        <path d="M30 310C120 310 130 210 200 205S285 95 370 90" strokeDasharray="12 7" strokeWidth="1.8" />
        <path d="M30 328C128 328 138 228 208 223S293 113 378 108" opacity="0.7" />
        <path d="M30 292C112 292 122 192 192 187S277 77 362 72" opacity="0.7" />
        {STATIONS.map(([x, y, t]) => (
          <g key={t} transform={`translate(${x} ${y})`}>
            <circle r="4" fill="currentColor" />
            <path d="M0 6V22" strokeWidth="1" />
            <text y="36" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="currentColor" stroke="none">
              {t}
            </text>
          </g>
        ))}
      </svg>
    );
  }
  if (kind === 'quantities') {
    return (
      <svg viewBox="0 0 400 400" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" direction="ltr">
        <path d="M20 190L70 150L120 230L175 120L235 250L290 110L340 200L380 170" strokeWidth="1.8" />
        <path d="M20 215H380" strokeWidth="1.6" strokeDasharray="6 5" />
        <g fontSize="10" fontFamily="monospace" fill="currentColor" stroke="none">
          <text x="160" y="176">CUT</text>
          <text x="223" y="243">FILL</text>
        </g>
        <g transform="translate(40 282)">
          {BARS.map(([n, w], i) => (
            <g key={n} transform={`translate(0 ${i * 18})`}>
              <text x="0" y="9" fontSize="9" fontFamily="monospace" fill="currentColor" stroke="none">{n}</text>
              <rect x="28" y="1" width={w} height="9" rx="3" fill="currentColor" stroke="none" opacity={0.32 + i * 0.14} />
            </g>
          ))}
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 400 400" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" direction="ltr">
      <rect x="20" y="20" width="360" height="360" rx="8" strokeWidth="1.5" />
      <g transform="translate(74 86)">
        <rect x="0" y="0" width="190" height="130" strokeWidth="1.8" />
        <path d="M60 0V130M120 0V70M0 70H120M120 95H190M155 70V130" />
        {COLS.map(([x, y], i) => (
          <rect key={i} x={x - 3.5} y={y - 3.5} width="7" height="7" fill="currentColor" stroke="none" />
        ))}
        <text x="95" y="-14" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="currentColor" stroke="none">19.00</text>
      </g>
      <g transform="translate(216 300)">
        <rect x="0" y="0" width="150" height="66" rx="4" strokeWidth="1.3" />
        <path d="M0 24H150M0 46H150M80 24V66" strokeWidth="0.9" />
        <text x="10" y="16" fontSize="8.5" fontFamily="monospace" fill="currentColor" stroke="none">AS-BUILT · A-101</text>
        <text x="10" y="38" fontSize="8" fontFamily="monospace" fill="currentColor" stroke="none">1:100 · DWG</text>
      </g>
    </svg>
  );
}

function ChainStack({ onShowSamples }: { onShowSamples: (id: TrackId) => void }) {
  const [active, setActive] = useState(0);
  const [exploded, setExploded] = useState(true);
  const [hidden, setHidden] = useState<Record<string, boolean>>({});
  const [size, setSize] = useState(340);

  useEffect(() => {
    const onResize = () =>
      setSize(window.innerWidth < 640 ? 225 : window.innerWidth < 1024 ? 290 : 340);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const gap = exploded ? (size < 260 ? 48 : 66) : 12;
  const track = tracks[active];

  return (
    <div className="mt-24 grid grid-cols-1 items-center gap-10 border-t border-ink/12 pt-20 lg:mt-32 lg:grid-cols-12 lg:gap-12">
      {/* المكدّس ثلاثي الأبعاد */}
      <div
        className="relative h-[380px] sm:h-[460px] lg:col-span-6 lg:h-[540px]"
        style={{ perspective: '1800px', perspectiveOrigin: '50% 48%' }}
      >
        <div className="grid h-full w-full place-items-center">
          <div
            className="cad-stack"
            style={{
              width: size,
              height: size,
              marginTop: size * 0.24,
              transform: `rotateX(58deg) rotateZ(${-36 + (active - 1.5) * 4}deg)`,
            }}
          >
            <div
              className="cad-layer pointer-events-none"
              style={{ transform: `translateZ(${-gap * 0.7}px)` }}
              aria-hidden="true"
            >
              <span
                className="plate"
                style={{
                  background: '#0a0a0b',
                  borderColor: 'rgba(255,209,0,0.65)',
                }}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5">
                <span className="mono text-[10px] tracking-[0.26em] text-safety">
                  DWG · XLSX · PDF
                </span>
                <span className="font-display text-sm font-semibold text-fg">ملف يُعتمد</span>
              </div>
            </div>

            {tracks.map((t, i) => {
              const isActive = i === active;
              const isHidden = !!hidden[t.id];
              return (
                <button
                  key={t.id}
                  type="button"
                  className="cad-layer"
                  data-active={isActive}
                  aria-label={`طبقة ${t.chainLabel}`}
                  aria-pressed={isActive}
                  onClick={() => setActive(i)}
                  style={{
                    transform: `translateZ(${i * gap + (isActive ? 22 : 0)}px)`,
                    opacity: isHidden ? 0.08 : isActive ? 1 : 0.72,
                    color: isActive ? '#FFD100' : 'rgba(10,10,11,0.72)',
                  }}
                >
                  <span className="plate" />
                  <LayerArt kind={t.icon} />
                  <span
                    className={`absolute -top-3 start-3 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      isActive
                        ? 'bg-safety text-ink'
                        : 'border border-ink/20 bg-paper text-ink'
                    }`}
                  >
                    L{i + 1} · {t.chainLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* التحكم بطبقات السلسلة */}
      <div className="lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-ink-muted">{sections.chain.kicker}</p>
            <h3 className="mt-1 font-display text-2xl font-bold text-ink sm:text-3xl">
              {sections.chain.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className="rounded-full border border-ink/20 bg-white/70 px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-fg"
          >
            {exploded ? 'تجميع الطبقات' : 'تفكيك الطبقات'}
          </button>
        </div>

        <ul className="mt-6 space-y-2">
          {tracks.map((t, i) => {
            const isActive = i === active;
            return (
              <li
                key={t.id}
                className={`flex items-stretch overflow-hidden rounded-2xl border transition-colors ${
                  isActive
                    ? 'border-ink bg-ink text-fg'
                    : 'border-ink/12 bg-white/60 text-ink hover:bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  className="flex flex-1 items-center gap-4 px-4 py-3.5 text-start"
                >
                  <span
                    className={`mono grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-medium ${
                      isActive ? 'bg-safety text-ink' : 'bg-ink/8 text-ink'
                    }`}
                  >
                    0{i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-sm font-semibold sm:text-base">
                      {t.chainLabel}
                    </span>
                    <span
                      className={`block text-xs ${
                        isActive ? 'text-fg/65' : 'text-ink-muted'
                      }`}
                    >
                      {t.chainNote}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setHidden((h) => ({ ...h, [t.id]: !h[t.id] }))}
                  aria-label={hidden[t.id] ? `إظهار ${t.chainLabel}` : `إخفاء ${t.chainLabel}`}
                  className={`grid w-12 shrink-0 place-items-center border-s transition-colors ${
                    isActive
                      ? 'border-white/12 text-fg/70 hover:text-safety'
                      : 'border-ink/10 text-ink-muted hover:text-ink'
                  }`}
                >
                  {hidden[t.id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink/12 bg-white/80 p-5">
          <div>
            <span className="mono text-[11px] text-ink-muted" dir="ltr">
              {track.code}
            </span>
            <p className="mt-1 text-xs font-medium text-ink sm:text-sm">
              {track.deliverables.join(' · ')}
            </p>
          </div>
          <RollButton
            onClick={() => onShowSamples(track.id)}
            variant="dark"
            size="sm"
          >
            شاهد النماذج
          </RollButton>
        </div>
      </div>
    </div>
  );
}

export function CapabilitiesSheet({
  onShowSamples,
  onRequest,
}: {
  onShowSamples: (id: TrackId) => void;
  onRequest: (subject: string) => void;
}) {
  const [openTrack, setOpenTrack] = useState<TrackId>('survey');

  return (
    <section
      id="tracks"
      className="sheet-light relative z-10 rounded-t-[36px] bg-paper pt-20 pb-28 text-ink sm:rounded-t-[48px] sm:pt-28 sm:pb-36 lg:rounded-t-[60px] lg:pt-36 lg:pb-44"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <SectionHead
          index="04"
          sub={sections.tracks.sub}
          title={sections.tracks.title}
          desc={sections.tracks.desc}
          tone="light"
        />

        {/* الصفوف الأربعة المرقّمة للمسارات */}
        <div className="mt-14 divide-y divide-ink/14 border-y border-ink/14 sm:mt-16">
          {tracks.map((t, i) => {
            const isOpen = openTrack === t.id;
            return (
              <div key={t.id} className="py-7 sm:py-10">
                <button
                  type="button"
                  onClick={() => setOpenTrack(t.id)}
                  aria-expanded={isOpen}
                  className="group grid w-full grid-cols-1 items-center gap-4 text-start md:grid-cols-12"
                >
                  <span
                    className={`mono text-right text-5xl leading-none font-normal transition-colors sm:text-6xl lg:text-7xl md:col-span-2 ${
                      isOpen ? 'text-ink' : 'text-ink/30 group-hover:text-ink/70'
                    }`}
                    dir="ltr"
                  >
                    0{i + 1}
                  </span>
                  <div className="md:col-span-4">
                    <h3 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                      {t.title}
                    </h3>
                    <p className="mono mt-1 text-right text-[11px] text-ink-muted" dir="ltr">
                      {t.subtitle}
                    </p>
                  </div>
                  <p className="text-sm leading-[1.8] text-ink-muted sm:text-base md:col-span-5">
                    {t.description}
                  </p>
                  <div className="hidden justify-end md:col-span-1 md:flex">
                    <span
                      className={`grid h-11 w-11 place-items-center rounded-full border transition-all duration-300 ${
                        isOpen
                          ? 'rotate-45 border-ink bg-ink text-safety'
                          : 'border-ink/20 text-ink group-hover:border-ink'
                      }`}
                    >
                      <Plus className="h-5 w-5" />
                    </span>
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.42, ease: EASE_REVEAL }}
                      className="overflow-hidden"
                    >
                      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
                        <div className="hidden md:col-span-2 md:block" />
                        <div className="space-y-7 md:col-span-10">
                          <div>
                            <h4 className="text-xs font-semibold text-ink-muted">القدرات</h4>
                            <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                              {t.capabilities.map((c) => (
                                <li
                                  key={c}
                                  className="flex items-start gap-2.5 text-sm leading-relaxed text-ink/90"
                                >
                                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" />
                                  {c}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                            <div>
                              <h4 className="text-xs font-semibold text-ink-muted">الأدوات</h4>
                              <div className="mt-2.5 flex flex-wrap gap-1.5">
                                {t.tools.map((tool) => (
                                  <span
                                    key={tool}
                                    className="rounded-full border border-ink/16 bg-white/75 px-3 py-1 text-xs font-medium text-ink"
                                  >
                                    {tool}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div>
                              <h4 className="text-xs font-semibold text-ink-muted">المخرجات</h4>
                              <div className="mt-2.5 flex flex-wrap gap-1.5">
                                {t.deliverables.map((d) => (
                                  <span
                                    key={d}
                                    className="rounded-full bg-ink px-3 py-1 text-[11px] font-medium text-fg"
                                  >
                                    {d}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div>
                              <h4 className="text-xs font-semibold text-ink-muted">
                                الأدوار الوظيفية
                              </h4>
                              <div className="mt-2.5 flex flex-wrap gap-1.5">
                                {t.roles.map((r) => (
                                  <span
                                    key={r}
                                    className="rounded-full border border-ink/14 px-3 py-1 text-[11px] text-ink-muted"
                                  >
                                    {r}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="pt-1">
                            <RollButton
                              onClick={() => onShowSamples(t.id)}
                              variant="dark"
                              size="sm"
                            >
                              شاهد نماذج هذا المسار
                            </RollButton>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* طبقات السلسلة ثلاثية الأبعاد */}
        <ChainStack onShowSamples={onShowSamples} />

        {/* الخدمات المباشرة */}
        <div id="services" className="mt-28 border-t border-ink/12 pt-20 lg:mt-36">
          <SectionHead
            index="05"
            sub={sections.services.sub}
            title={sections.services.title}
            desc={sections.services.desc}
            tone="light"
          />

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <Reveal key={s.id} delay={(i % 3) * 0.06}>
                <article className="group flex h-full flex-col rounded-[26px] border border-ink/10 bg-white/80 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-ink/30 hover:bg-white sm:p-7">
                  <div className="flex items-center justify-between">
                    <span className="mono text-xs text-ink-muted" dir="ltr">
                      {s.code}
                    </span>
                    <ArrowUpLeft className="h-4 w-4 text-ink-muted transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-ink">{s.title}</h3>
                  <p className="mt-2 text-sm leading-[1.8] text-ink-muted">{s.description}</p>
                  <ul className="mt-5 space-y-1.5">
                    {s.deliverables.map((d) => (
                      <li key={d} className="flex items-center gap-2 text-sm text-ink/85">
                        <FileText className="h-3.5 w-3.5 shrink-0 text-ink/55" />
                        {d}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-auto pt-5 text-xs text-ink-muted">{s.note}</p>
                  <button
                    type="button"
                    onClick={() => onRequest(s.subject)}
                    className="mt-4 inline-flex items-center gap-1.5 self-start rounded-full border border-ink/18 px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-safety"
                  >
                    اطلب هذه الخدمة
                  </button>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="rounded-[26px] border border-ink/10 bg-white/75 p-6 sm:p-8 lg:col-span-8">
              <p className="text-xs font-semibold text-ink-muted">كيف تسير الخدمة</p>
              <ol className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-3">
                {serviceSteps.map((st, i) => (
                  <li key={st.title}>
                    <span className="mono inline-grid h-8 w-8 place-items-center rounded-full bg-ink text-xs font-medium text-safety">
                      0{i + 1}
                    </span>
                    <h4 className="mt-3 font-display text-base font-bold text-ink">{st.title}</h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{st.desc}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="flex flex-col justify-between rounded-[26px] bg-ink p-6 text-fg sm:p-8 lg:col-span-4">
              <p className="text-sm leading-[1.85] text-fg/75">{servicesNote}</p>
              <div className="mt-6">
                <RollButton href="#contact" variant="safety" size="md">
                  اطلب عرض سعر
                </RollButton>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
