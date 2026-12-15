import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpLeft, X } from 'lucide-react';
import {
  projectKinds,
  projects,
  projectsNote,
  sections,
  tracks,
  type Project,
  type TrackId,
} from '../data';
import { EASE_EXPO, Num, Reveal, SectionHead } from './ui';

export interface ProjectFilter {
  kind: string;
  track: TrackId | 'all';
}

const KIND_LABEL: Record<Project['kind'], string> = {
  field: 'تدريب ميداني',
  applied: 'نموذج تطبيقي',
};

function StackingCard({
  project,
  index,
  total,
  progress,
  stackEnabled,
  onOpen,
}: {
  project: Project;
  index: number;
  total: number;
  progress: MotionValue<number>;
  stackEnabled: boolean;
  onOpen: () => void;
}) {
  const targetScale = 1 - (total - 1 - index) * 0.032;
  const start = total > 1 ? index / total : 0;
  const scale = useTransform(progress, [start, 1], [1, targetScale]);

  return (
    <div
      className={
        stackEnabled
          ? 'lg:sticky lg:top-24 lg:mb-10'
          : ''
      }
      style={stackEnabled ? { paddingTop: `${index * 18}px` } : undefined}
    >
      <motion.article
        style={stackEnabled ? { scale } : undefined}
        className="group origin-top overflow-hidden rounded-[28px] border border-white/14 bg-surface p-5 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9)] transition-colors duration-300 hover:border-white/25 sm:rounded-[38px] sm:p-7 lg:rounded-[44px] lg:p-9"
      >
        {/* الصف العلوي */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5 sm:pb-6">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            <span className="mono text-3xl leading-none font-normal text-safety sm:text-4xl" dir="ltr">
              0{project.id}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="mono text-[11px] text-muted" dir="ltr">
                  {project.code}
                </span>
                <span className="text-xs text-muted">
                  · {project.year} · {project.location}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    project.kind === 'field'
                      ? 'bg-safety text-ink'
                      : 'border border-white/20 text-fg/85'
                  }`}
                >
                  {KIND_LABEL[project.kind]}
                </span>
              </div>
              <h3 className="mt-1.5 font-display text-xl font-bold text-fg sm:text-2xl lg:text-3xl">
                {project.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpen}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-xs font-semibold text-fg transition-all duration-200 hover:border-safety hover:bg-safety hover:text-ink sm:text-sm"
          >
            التفاصيل
            <ArrowUpLeft className="h-4 w-4" />
          </button>
        </div>

        {/* الصف السفلي */}
        <div className="mt-6 grid grid-cols-1 items-center gap-6 lg:mt-8 lg:grid-cols-12 lg:gap-10">
          <button
            type="button"
            onClick={onOpen}
            aria-label={`عرض تفاصيل ${project.title}`}
            className="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] bg-black text-start sm:rounded-[26px] lg:col-span-7"
          >
            <img
              src={project.image}
              alt={project.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          </button>

          <div className="flex flex-col lg:col-span-5">
            <p className="text-sm font-medium text-safety">{project.scope}</p>
            <p className="mt-3 text-sm leading-[1.9] text-fg/72 sm:text-[15.5px]">
              {project.description}
            </p>

            <dl className="mt-6 grid grid-cols-3 gap-4 border-y border-white/10 py-4 sm:py-5">
              {project.stats.map((s) => (
                <div key={s.label}>
                  <dd className="mono text-base font-medium text-fg sm:text-xl">
                    <Num v={s.value} />
                  </dd>
                  <dt className="mt-1 text-[11px] leading-snug text-muted">{s.label}</dt>
                </div>
              ))}
            </dl>

            <ul className="mt-5 flex flex-wrap gap-1.5">
              {project.deliverables.map((d) => (
                <li
                  key={d}
                  className="rounded-full border border-white/12 bg-white/[0.03] px-3 py-1 text-[11px] text-fg/80"
                >
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export function Projects({
  filter,
  onFilter,
}: {
  filter: ProjectFilter;
  onFilter: (f: ProjectFilter) => void;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ['start start', 'end end'],
  });

  const list = useMemo(
    () =>
      projects.filter(
        (p) =>
          (filter.kind === 'all' || p.kind === filter.kind) &&
          (filter.track === 'all' || p.track === filter.track),
      ),
    [filter],
  );

  const open = openIndex !== null ? projects[openIndex] : null;
  const stackEnabled = list.length >= 2;

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenIndex(null);
      if (e.key === 'ArrowLeft')
        setOpenIndex((i) => (i === null ? null : (i + 1) % projects.length));
      if (e.key === 'ArrowRight')
        setOpenIndex((i) => (i === null ? null : (i - 1 + projects.length) % projects.length));
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [openIndex]);

  const step = (d: number) =>
    setOpenIndex((i) => (i === null ? null : (i + d + projects.length) % projects.length));

  return (
    <section
      id="projects"
      className="relative z-20 -mt-10 rounded-t-[36px] bg-obsidian-soft pt-20 pb-24 text-fg sm:-mt-14 sm:rounded-t-[48px] sm:pt-28 sm:pb-32 lg:rounded-t-[60px] lg:pt-36 lg:pb-40"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <SectionHead
          index="06"
          sub={sections.projects.sub}
          title={sections.projects.title}
          desc={sections.projects.desc}
        />

        {/* فلاتر كبسولية هادئة */}
        <Reveal delay={0.08} className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div
            className="inline-flex flex-wrap gap-1.5 rounded-full border border-white/12 bg-surface p-1"
            role="group"
            aria-label="تصفية حسب النوع"
          >
            {projectKinds.map((k) => {
              const active = filter.kind === k.id;
              return (
                <button
                  key={k.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onFilter({ ...filter, kind: k.id })}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                    active ? 'bg-safety text-ink' : 'text-muted hover:text-fg'
                  }`}
                >
                  {k.label}
                </button>
              );
            })}
          </div>

          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="تصفية حسب المسار"
          >
            <button
              type="button"
              aria-pressed={filter.track === 'all'}
              onClick={() => onFilter({ ...filter, track: 'all' })}
              className={`rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
                filter.track === 'all'
                  ? 'bg-white/14 text-fg'
                  : 'border border-white/12 text-muted hover:text-fg'
              }`}
            >
              كل المسارات
            </button>
            {tracks.map((t) => {
              const active = filter.track === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onFilter({ ...filter, track: t.id })}
                  className={`rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-white/14 text-fg'
                      : 'border border-white/12 text-muted hover:text-fg'
                  }`}
                >
                  {t.shortLabel}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* البطاقات المكدّسة اللاصقة */}
        {list.length === 0 ? (
          <div className="mt-10 rounded-[28px] border border-white/10 bg-surface p-12 text-center">
            <p className="text-sm text-muted">لا يوجد نموذج يطابق هذا الفلتر.</p>
            <button
              type="button"
              onClick={() => onFilter({ kind: 'all', track: 'all' })}
              className="mt-4 rounded-full border border-white/18 px-5 py-2 text-xs font-semibold text-fg transition-colors hover:border-safety hover:text-safety"
            >
              إعادة الضبط
            </button>
          </div>
        ) : (
          <div ref={stackRef} className="relative mt-10 space-y-6 lg:space-y-0 lg:pb-8">
            {list.map((p, i) => (
              <StackingCard
                key={p.id}
                project={p}
                index={i}
                total={list.length}
                progress={scrollYProgress}
                stackEnabled={stackEnabled}
                onOpen={() => setOpenIndex(projects.indexOf(p))}
              />
            ))}
          </div>
        )}

        <Reveal className="mt-10 lg:mt-14">
          <p className="max-w-3xl border-s-2 border-safety/60 ps-4 text-xs leading-[1.9] text-muted sm:text-sm">
            {projectsNote}
          </p>
        </Reveal>
      </div>

      {/* نافذة تفاصيل النموذج — تُعرض عبر Portal فوق شريط التنقل */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && openIndex !== null && (
              <motion.div
                key="proj-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                onClick={() => setOpenIndex(null)}
                className="fixed inset-0 z-[90] grid place-items-center bg-black/82 p-4 backdrop-blur-md"
              >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={open.title}
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.34, ease: EASE_EXPO }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[28px] border border-white/16 bg-surface sm:rounded-[36px]"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(null)}
                aria-label="إغلاق"
                className="liquid-glass liquid-glass--dark absolute top-4 end-4 z-10 grid h-10 w-10 place-items-center rounded-full text-fg transition-colors hover:text-safety"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="aspect-[16/9] w-full overflow-hidden bg-black">
                <img src={open.image} alt={open.title} className="h-full w-full object-cover" />
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mono text-xs text-safety" dir="ltr">
                    {open.code}
                  </span>
                  <span className="text-xs text-muted">
                    · {open.year} · {open.location}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      open.kind === 'field'
                        ? 'bg-safety text-ink'
                        : 'border border-white/20 text-fg/85'
                    }`}
                  >
                    {KIND_LABEL[open.kind]}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold text-fg sm:text-3xl">
                  {open.title}
                </h3>
                <p className="mt-1 text-sm text-safety">{open.scope}</p>
                <p className="mt-4 text-sm leading-[1.9] text-fg/78 sm:text-base">
                  {open.description}
                </p>

                <dl className="mt-6 grid grid-cols-3 gap-4 border-y border-white/10 py-4">
                  {open.stats.map((s) => (
                    <div key={s.label}>
                      <dd className="mono text-lg font-medium text-fg sm:text-xl">
                        <Num v={s.value} />
                      </dd>
                      <dt className="mt-1 text-[11px] text-muted">{s.label}</dt>
                    </div>
                  ))}
                </dl>

                <p className="mt-6 text-xs font-medium text-muted">المخرجات</p>
                <ul className="mt-2.5 flex flex-wrap gap-2">
                  {open.deliverables.map((d) => (
                    <li
                      key={d}
                      className="rounded-full border border-white/14 bg-white/[0.04] px-3 py-1 text-xs text-fg/85"
                    >
                      {d}
                    </li>
                  ))}
                </ul>

                <p className="mt-6 border-s-2 border-safety/60 ps-4 text-xs leading-relaxed text-muted">
                  هذا النموذج من تدريبي العملي الموثق في سجلاتي. التوثيق الكامل (DWG · XLSX · تقارير)
                  متاح عند الطلب.
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/16 px-4 py-2 text-xs font-medium text-fg transition-colors hover:border-safety hover:text-safety"
                  >
                    <ArrowRight className="h-4 w-4" />
                    السابق
                  </button>
                  <span className="mono text-xs text-muted" dir="ltr">
                    0{openIndex + 1} / 0{projects.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/16 px-4 py-2 text-xs font-medium text-fg transition-colors hover:border-safety hover:text-safety"
                  >
                    التالي
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
