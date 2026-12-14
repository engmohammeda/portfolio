import { useCallback, useEffect, useState } from "react";
import { cn } from "../utils/cn";
import { projects, projectsNote, sections, tracks, type Project } from "../data";
import { projectBus, projectDetails } from "../projectDetails";
import { Reveal, useTilt } from "../hooks";
import { SectionHead, SectionShell } from "./Section";
import { IconArrow, IconClose, IconWhatsapp } from "./Icons";

const WA = "https://wa.me/966566743293";

const FILTERS = [
  { id: "all", label: "الكل" },
  { id: "survey", label: "مساحة" },
  { id: "roads", label: "طرق" },
  { id: "quantities", label: "كميات" },
  { id: "cad", label: "مكتب فني" },
];

const trackBadge: Record<string, string> = {
  survey: "border-safety/50 bg-safety/10 text-safety",
  roads: "border-hazard/50 bg-hazard/10 text-hazard",
  quantities: "border-ok/50 bg-ok/10 text-ok",
  cad: "border-fog/40 bg-fog/10 text-fog",
};
const fileBadge: Record<string, string> = {
  DWG: "border-ok/50 bg-ok/10 text-ok",
  XLSX: "border-safety/50 bg-safety/10 text-safety",
  PDF: "border-hazard/50 bg-hazard/10 text-hazard",
};

function TrackBadge({ track }: { track: string }) {
  const t = tracks.find((x) => x.id === track);
  return (
    <span className={cn("px-2.5 py-1 font-mono text-[10px] font-bold tracking-widest uppercase clip-plate-sm", trackBadge[track])}>
      {t?.short_label ?? track}
    </span>
  );
}

/* ------------------------------------------------------------ project card */
function ProjectCard({
  project,
  featured = false,
  onOpen,
}: {
  project: Project;
  featured?: boolean;
  onOpen: (code: string) => void;
}) {
  const { ref, onMove, onLeave } = useTilt(5);

  return (
    <article
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={cn(
        "tilt-card group relative h-full border border-line bg-steel/40 clip-plate transition-colors duration-500 hover:border-safety/50",
        featured && "lg:grid lg:grid-cols-2"
      )}
    >
      <div className={cn("relative overflow-hidden", featured ? "aspect-[16/10] lg:aspect-auto lg:min-h-[430px]" : "aspect-[16/10]")}>
        <img src={project.image} alt={project.title} loading="lazy" className="img-tech absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-ink/25" aria-hidden />
        <div className="absolute right-4 top-4 flex items-center gap-2">
          <span className="bg-ink/85 px-2.5 py-1.5 font-mono text-[10.5px] font-bold tracking-widest text-safety backdrop-blur-sm clip-plate-sm">
            {project.code}
          </span>
          <TrackBadge track={project.track} />
        </div>
        <div className="absolute bottom-4 left-4 flex items-center gap-2 font-mono text-[10.5px] tracking-widest text-paper/90">
          <span className="border border-paper/25 bg-ink/75 px-2 py-1 backdrop-blur-sm">{project.year}</span>
          <span className="border border-paper/25 bg-ink/75 px-2 py-1 backdrop-blur-sm">{project.location}</span>
        </div>
        <button
          type="button"
          onClick={() => onOpen(project.code)}
          className="absolute bottom-4 right-4 flex items-center gap-2 bg-safety px-3.5 py-2 text-[12px] font-bold text-ink opacity-0 transition-all duration-300 group-hover:opacity-100 focus-visible:opacity-100 clip-plate-sm"
          tabIndex={-1}
          aria-label={`فتح ملف النموذج ${project.code}`}
        >
          فتح ملف النموذج
          <IconArrow className="size-3.5" />
        </button>
        <span
          className="pointer-events-none absolute inset-x-0 top-0 h-10 -translate-y-full bg-gradient-to-b from-safety/25 to-transparent transition-transform duration-700 group-hover:translate-y-[1200%]"
          aria-hidden
        />
      </div>

      <div className={cn("relative p-6 md:p-7", featured && "lg:flex lg:flex-col lg:justify-center")}>
        <h3 className="font-display text-xl font-extrabold text-paper transition-colors duration-300 group-hover:text-safety md:text-2xl">
          {project.title}
        </h3>
        <p className="mt-1.5 font-mono text-[11px] tracking-wide text-fog">{project.scope}</p>
        <p className="mt-4 text-[13.5px] leading-[1.95] text-fog">{project.description}</p>

        <dl className="mt-6 grid grid-cols-3 divide-x divide-x-reverse divide-line border-y border-line">
          {project.stats.map((s) => (
            <div key={s.label} className="px-3 py-3.5 text-center first:pr-0 last:pl-0">
              <dd className="font-mono text-[15px] font-bold text-safety md:text-base">{s.value}</dd>
              <dt className="mt-1 text-[11px] text-fog">{s.label}</dt>
            </div>
          ))}
        </dl>

        <div className="mt-5 flex flex-wrap gap-2">
          {project.deliverables.map((d) => (
            <span key={d} className="border border-line bg-coal px-2.5 py-1.5 text-[11.5px] text-paper/90 clip-plate-sm">
              {d}
            </span>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onOpen(project.code)}
            className="group/btn inline-flex items-center gap-2 border border-safety/50 bg-safety/[0.08] px-4 py-2.5 text-[12.5px] font-bold text-safety transition-colors hover:bg-safety hover:text-ink clip-plate-sm"
          >
            افتح ملف النموذج
            <IconArrow className="size-3.5 transition-transform duration-300 group-hover/btn:-translate-x-1" />
          </button>
          <a
            href={`${WA}?text=${encodeURIComponent(`مرحباً محمد، أطلب توثيق النموذج ${project.code} — ${project.title}`)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-fog transition-colors hover:text-safety"
          >
            <IconWhatsapp className="size-4" />
            اطلب التوثيق الكامل
          </a>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------- detail sheet */
function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const d = projectDetails[project.code];

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <div className="modal-bg absolute inset-0 bg-ink/90 backdrop-blur-sm" onClick={onClose} />
      <div className="modal-sheet relative flex max-h-[94svh] w-full max-w-5xl flex-col border border-safety/40 bg-coal shadow-[0_40px_120px_-30px_rgba(0,0,0,0.95)] clip-plate sm:max-h-[88svh]">
        {/* title block */}
        <div className="flex items-start justify-between gap-4 p-5 md:p-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="bg-safety px-2.5 py-1 font-mono text-[11px] font-bold tracking-widest text-ink">{project.code}</span>
              <TrackBadge track={project.track} />
              <span className="font-mono text-[11px] tracking-wide text-fog" dir="ltr">
                {project.year} · {project.location}
              </span>
            </div>
            <h3 className="mt-3 font-display text-2xl font-extrabold text-paper">{project.title}</h3>
            <p className="mt-1 text-[13px] text-fog">{project.scope}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="grid size-11 shrink-0 place-items-center border border-line text-paper transition-colors hover:border-safety hover:bg-safety hover:text-ink clip-plate-sm"
            aria-label="إغلاق"
          >
            <IconClose className="size-5" />
          </button>
        </div>
        <div className="hazard-solid h-2 shrink-0" aria-hidden />

        <div className="overflow-y-auto p-5 md:p-6">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
            {/* record table */}
            <div className="border border-line bg-coal clip-plate-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
                <h4 className="text-[13.5px] font-bold text-paper">{d?.tableTitle ?? "بيانات النموذج"}</h4>
                <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-safety" dir="ltr">
                  {d?.sheet ?? "SAMPLE"}
                </span>
              </div>
              {d ? (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[540px] text-start">
                      <thead>
                        <tr className="bg-safety/[0.14] text-[11.5px] text-safety">
                          {d.columns.map((c) => (
                            <th key={c} className="whitespace-nowrap px-3 py-2.5 text-start font-bold">
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {d.rows.map((r, i) => (
                          <tr key={i} className={cn("border-t border-line/70 transition-colors", i % 2 ? "bg-steel/40" : "bg-coal", "hover:bg-safety/[0.1]")}>
                            {r.map((cell, j) => (
                              <td
                                key={j}
                                className={cn(
                                  "whitespace-nowrap px-3 py-2.5 font-mono text-[12.5px]",
                                  j === 0 ? "font-bold text-safety" : "text-paper/90"
                                )}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {d.note && <p className="border-t border-line px-4 py-3 text-[12px] leading-relaxed text-fog">{d.note}</p>}
                </>
              ) : (
                <p className="p-5 text-[13px] text-fog">{project.description}</p>
              )}
            </div>

            {/* method + files */}
            <aside className="space-y-4">
              <dl className="grid grid-cols-3 divide-x divide-x-reverse divide-line border border-line bg-steel/40 clip-plate-sm">
                {project.stats.map((s) => (
                  <div key={s.label} className="px-2 py-3.5 text-center">
                    <dd className="font-mono text-[15px] font-bold text-safety">{s.value}</dd>
                    <dt className="mt-1 text-[11px] leading-tight text-fog">{s.label}</dt>
                  </div>
                ))}
              </dl>

              <div className="border border-line bg-steel/40 p-4 clip-plate-sm">
                <span className="font-mono text-[10px] font-bold tracking-[0.25em] text-safety uppercase">Method</span>
                <p className="mt-2 text-[12.5px] leading-[1.9] text-fog">{d?.method ?? project.description}</p>
              </div>

              <div className="border border-line bg-steel/40 p-4 clip-plate-sm">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold tracking-[0.25em] text-safety uppercase">Deliverables</span>
                  <span className="text-[11px] text-fog">متاحة عند الطلب</span>
                </div>
                <ul className="mt-3 space-y-2">
                  {project.deliverables.map((f, i) => {
                    const type = d?.files[i]?.type ?? (i === 0 ? "DWG" : i === 1 ? "PDF" : "XLSX");
                    return (
                      <li key={f} className="flex items-center justify-between gap-2 border border-line bg-coal px-3 py-2">
                        <span className="text-[12px] text-paper/90">{f}</span>
                        <span className={cn("shrink-0 border px-1.5 py-0.5 font-mono text-[10px] font-bold", fileBadge[type])}>{type}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </aside>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-4 border border-safety/35 bg-safety/[0.06] p-4 sm:flex-row">
            <p className="text-[12.5px] leading-relaxed text-paper/90">
              هذه عيّنة توثيقية — الملفات الكاملة بجداولها ومذكرة الحساب جاهزة للمراجعة عند الطلب.
            </p>
            <a
              href={`${WA}?text=${encodeURIComponent(`مرحباً محمد، أرغب بمراجعة توثيق النموذج ${project.code} — ${project.title}`)}`}
              target="_blank"
              rel="noreferrer"
              className="btn-sweep inline-flex shrink-0 items-center gap-2.5 bg-safety px-5 py-3 text-[13px] font-bold text-ink transition-colors hover:bg-amber clip-plate-sm"
            >
              <IconWhatsapp className="size-4" />
              اطلب الملفات كاملة
            </a>
          </div>
        </div>
      </div>

      <style>{`
        .modal-bg { animation: modal-fade .3s ease-out both; }
        .modal-sheet { animation: modal-up .5s cubic-bezier(.22,1,.36,1) both; }
        @keyframes modal-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes modal-up { from { opacity: 0; transform: translateY(40px) scale(.97); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) { .modal-bg, .modal-sheet { animation: none; } }
      `}</style>
    </div>
  );
}

/* ------------------------------------------------------------------ section */
export default function Projects() {
  const [filter, setFilter] = useState("all");
  const [openCode, setOpenCode] = useState<string | null>(null);

  useEffect(() => {
    const onFilter = (e: Event) => setFilter((e as CustomEvent<string>).detail);
    projectBus.addEventListener("filter", onFilter);
    return () => projectBus.removeEventListener("filter", onFilter);
  }, []);

  const close = useCallback(() => setOpenCode(null), []);
  const list = filter === "all" ? projects : projects.filter((p) => p.track === filter);
  const openProject = projects.find((p) => p.code === openCode) ?? null;

  return (
    <SectionShell id="projects" className="relative overflow-hidden bg-coal">
      <div className="absolute inset-0 blueprint-grid opacity-40" aria-hidden />
      <div className="relative">
        <SectionHead code="SEC·03" sub={sections.projects.sub} title={sections.projects.title} desc={sections.projects.desc} />

        {/* filters */}
        <Reveal>
          <div className="mb-8 flex flex-wrap items-center gap-2" role="group" aria-label="تصفية النماذج حسب المسار">
            {FILTERS.map((f) => {
              const n = f.id === "all" ? projects.length : projects.filter((p) => p.track === f.id).length;
              const on = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={on}
                  className={cn(
                    "flex items-center gap-2 border px-4 py-2 text-[13px] font-bold transition-all duration-300 clip-plate-sm",
                    on ? "border-safety bg-safety text-ink" : "border-line bg-steel/60 text-fog hover:border-safety/60 hover:text-paper"
                  )}
                >
                  {f.label}
                  <span className={cn("font-mono text-[11px]", on ? "text-ink/70" : "text-fog/70")}>{n}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <div key={filter} className="panel-swap grid gap-5 lg:grid-cols-2">
          {list.map((p, i) => (
            <ProjectCard key={p.code} project={p} featured={i === 0 && filter !== "all" ? false : i === 0} onOpen={setOpenCode} />
          ))}
        </div>

        {/* transparency note */}
        <Reveal delay={120}>
          <div className="mt-10 flex flex-col gap-5 border border-line bg-steel/40 p-6 clip-plate md:flex-row md:items-center md:justify-between md:p-7">
            <div className="flex items-start gap-4">
              <span className="hazard-solid mt-1 hidden w-2 self-stretch md:block" aria-hidden />
              <div>
                <span className="font-mono text-[10px] tracking-[0.3em] text-safety uppercase">Full Transparency · الملف بصدق</span>
                <p className="mt-2 max-w-2xl text-[13.5px] leading-[1.95] text-fog">{projectsNote}</p>
              </div>
            </div>
            <a
              href={WA}
              target="_blank"
              rel="noreferrer"
              className="btn-sweep inline-flex shrink-0 items-center gap-2.5 bg-safety px-6 py-3.5 text-[13.5px] font-bold text-ink transition-colors hover:bg-amber clip-plate-sm"
            >
              <IconWhatsapp className="size-4.5" />
              اطلب التوثيق أو ناقش فرصة
            </a>
          </div>
        </Reveal>
      </div>

      {openProject && <ProjectModal project={openProject} onClose={close} />}
    </SectionShell>
  );
}
