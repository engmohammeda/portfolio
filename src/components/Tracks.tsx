import { useState } from "react";
import { cn } from "../utils/cn";
import { sections, tracks, type Track } from "../data";
import { projectBus } from "../projectDetails";
import { Reveal } from "../hooks";
import { SectionHead, SectionShell } from "./Section";
import { trackIcon, IconArrow, IconCheck } from "./Icons";

/* ---------------------------------------------------------- blueprint sheet */
const PAPER = "rgba(242,239,230,0.72)";
const MONO = "IBM Plex Mono, ui-monospace, monospace";
const KUFI = "Noto Kufi Arabic, sans-serif";

function Blueprint({ track }: { track: Track }) {
  const t = track.id;

  return (
    <div className="border border-line bg-coal clip-plate-sm">
      <div className="flex items-center justify-between border-b border-line px-3.5 py-2.5">
        <span className="font-mono text-[10px] font-bold tracking-[0.25em] text-safety">SHEET {track.code}</span>
        <span className="font-mono text-[10px] tracking-[0.2em] text-fog" dir="ltr">
          SCALE 1:500
        </span>
      </div>
      <svg key={t} viewBox="0 0 320 190" className="bp block h-auto w-full" role="img" aria-label={`رسم توضيحي لمسار ${track.title}`}>
        <defs>
          <pattern id="bp-grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M10 0H0V10" fill="none" stroke="rgba(242,239,230,0.07)" strokeWidth="0.6" />
          </pattern>
          <pattern id="bp-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0V6" stroke="rgba(255,196,0,0.4)" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="320" height="190" fill="url(#bp-grid)" />

        <g fill="none" strokeLinecap="square" strokeLinejoin="miter">
          {t === "survey" && (
            <>
              <path className="d" d="M22 158V34M22 158H146" stroke="rgba(242,239,230,0.22)" strokeWidth="0.8" />
              <path
                className="d"
                style={{ animationDelay: ".15s" }}
                d="M40 128L78 46L180 34L262 82L222 134Z"
                stroke="#ffc400"
                strokeWidth="1.6"
                fill="rgba(255,196,0,0.06)"
              />
              {[
                [40, 128],
                [78, 46],
                [180, 34],
                [262, 82],
                [222, 134],
              ].map(([x, y], i) => (
                <g key={i} className="f" style={{ animationDelay: `${0.55 + i * 0.1}s` }}>
                  <circle cx={x} cy={y} r="4.5" stroke="#f2efe6" strokeWidth="1.2" />
                  <path d={`M${x - 8} ${y}H${x + 8}M${x} ${y - 8}V${y + 8}`} stroke="#f2efe6" strokeWidth="0.8" />
                </g>
              ))}
              <path
                className="f"
                style={{ animationDelay: ".9s" }}
                d="M68.8 66A22 22 0 0 0 99.8 43.4"
                stroke={PAPER}
                strokeWidth="0.8"
                strokeDasharray="2 2"
              />
              <g className="f" style={{ animationDelay: "1.05s" }}>
                <path d="M296 58V28" stroke="#ffc400" strokeWidth="1.4" />
                <path d="M291 35L296 26L301 35Z" fill="#ffc400" />
              </g>
            </>
          )}

          {t === "roads" && (
            <>
              <path className="d" d="M25 135L255 45M255 45L215 160" stroke="rgba(242,239,230,0.45)" strokeWidth="1" />
              <path
                className="d"
                style={{ animationDelay: ".3s" }}
                d="M185.2 72.3A34.6 34.6 0 0 1 230.4 115.8"
                stroke="#ffc400"
                strokeWidth="2.6"
              />
              <g className="f" style={{ animationDelay: ".8s" }} stroke="rgba(242,239,230,0.5)" strokeWidth="0.9">
                <path d="M197.8 104.4L185.2 72.3M197.8 104.4L230.4 115.8" strokeDasharray="3 3" />
                <path d="M192.8 104.4H202.8M197.8 99.4V109.4" />
                <path d="M255 40.5L250 50.5H260Z" fill="#ffc400" />
              </g>
            </>
          )}

          {t === "quantities" && (
            <>
              <polygon className="d" points="76,84 244,84 270,126 50,126" fill="rgba(169,125,74,0.28)" stroke={PAPER} strokeWidth="1" />
              <polygon
                className="d"
                style={{ animationDelay: ".1s" }}
                points="76,84 244,84 270,126 50,126"
                fill="url(#bp-hatch)"
                stroke="none"
              />
              <polygon
                className="d"
                style={{ animationDelay: ".2s" }}
                points="88,64 232,64 244,84 76,84"
                fill="rgba(168,159,140,0.3)"
                stroke={PAPER}
                strokeWidth="1"
              />
              <polygon
                className="d"
                style={{ animationDelay: ".35s" }}
                points="97,50 223,50 232,64 88,64"
                fill="rgba(121,130,138,0.42)"
                stroke={PAPER}
                strokeWidth="1"
              />
              <polygon
                className="d"
                style={{ animationDelay: ".5s" }}
                points="105,42 215,42 223,50 97,50"
                fill="rgba(242,239,230,0.14)"
                stroke="#ffc400"
                strokeWidth="1.4"
              />
              <g className="f" style={{ animationDelay: ".9s" }} stroke="#ffc400" strokeWidth="0.9">
                <path d="M105 34H215M105 29V39M215 29V39" />
              </g>
              <g className="f" style={{ animationDelay: "1s" }} stroke="rgba(242,239,230,0.5)" strokeWidth="0.8">
                <path d="M50 126V134M270 126V134M50 130H270" strokeDasharray="3 2" />
              </g>
            </>
          )}

          {t === "cad" && (
            <>
              <rect className="d" x="52" y="12" width="262" height="148" stroke="rgba(242,239,230,0.5)" strokeWidth="1" fill="rgba(242,239,230,0.02)" />
              <rect className="d" style={{ animationDelay: ".2s" }} x="166" y="34" width="66" height="50" stroke={PAPER} strokeWidth="1.4" />
              <rect className="d" style={{ animationDelay: ".35s" }} x="232" y="34" width="62" height="30" stroke={PAPER} strokeWidth="1.4" />
              <rect className="d" style={{ animationDelay: ".5s" }} x="166" y="84" width="40" height="40" stroke={PAPER} strokeWidth="1.4" />
              <g className="f" style={{ animationDelay: ".8s" }}>
                <path
                  d="M166 20V146M232 20V146M294 20V146M160 34H300M160 84H300"
                  stroke="rgba(255,196,0,0.45)"
                  strokeWidth="0.7"
                  strokeDasharray="4 3"
                />
                {[
                  [166, 19, "A"],
                  [232, 19, "B"],
                  [294, 19, "C"],
                ].map(([x, y, k]) => (
                  <g key={String(k)}>
                    <circle cx={x} cy={y} r="6" stroke="#ffc400" strokeWidth="1" fill="#0d1012" />
                  </g>
                ))}
              </g>
              <g className="f" style={{ animationDelay: "1s" }} stroke="#f2efe6" strokeWidth="0.8">
                <path d="M166 132H294M166 128V136M294 128V136" />
                <path d="M163 135l3-3-3-3M297 135l-3-3 3-3" />
              </g>
            </>
          )}
        </g>

        {/* annotations */}
        <g className="f" style={{ animationDelay: "1.05s" }} fill="#f2efe6" fontSize="9.5" fontFamily={MONO} stroke="none">
          {t === "survey" && (
            <>
              <text x="34" y="143" textAnchor="end">P1 · BM</text>
              <text x="70" y="40" textAnchor="end">P2</text>
              <text x="180" y="25" textAnchor="middle">P3</text>
              <text x="271" y="86">P4</text>
              <text x="228" y="147">P5</text>
              <text x="96" y="72">62°</text>
              <text x="296" y="70" textAnchor="middle" fill="#ffc400" fontSize="10" fontWeight="700">N</text>
              <text x="150" y="162" fill="rgba(242,239,230,0.45)">E</text>
              <text x="17" y="31" fill="rgba(242,239,230,0.45)">N</text>
            </>
          )}
          {t === "roads" && (
            <>
              <text x="262" y="40">PI 0+318</text>
              <text x="178" y="68" textAnchor="end">PC 0+240</text>
              <text x="237" y="127">PT 0+395</text>
              <text x="210" y="112" textAnchor="end">R</text>
              <text x="28" y="148">A 0+000</text>
              <text x="222" y="158">B 1+205</text>
            </>
          )}
          {t === "quantities" && (
            <>
              <text x="160" y="30" textAnchor="middle" fill="#ffc400">W</text>
              <text x="160" y="108" textAnchor="middle" fontFamily={KUFI} fontSize="10">ردم</text>
              <text x="160" y="78" textAnchor="middle" fontFamily={KUFI} fontSize="10">تحت الأساس</text>
              <text x="160" y="60" textAnchor="middle" fontFamily={KUFI} fontSize="10">أساس</text>
              <text x="232" y="46" fontFamily={KUFI} fontSize="10">أسفلت</text>
              <text x="274" y="108">1 : 1.5</text>
              <text x="160" y="145" textAnchor="middle" fill="rgba(242,239,230,0.7)">b = W + 2 · s · h</text>
            </>
          )}
          {t === "cad" && (
            <>
              <text x="154" y="37" textAnchor="end" fill="#ffc400" fontSize="8.5">1</text>
              <text x="154" y="87" textAnchor="end" fill="#ffc400" fontSize="8.5">2</text>
              <text x="166" y="22" textAnchor="middle" fill="#ffc400" fontSize="8.5">A</text>
              <text x="232" y="22" textAnchor="middle" fill="#ffc400" fontSize="8.5">B</text>
              <text x="294" y="22" textAnchor="middle" fill="#ffc400" fontSize="8.5">C</text>
              <text x="230" y="141" textAnchor="middle">12.80 m</text>
              <text x="6" y="24" fill="#ffc400" fontSize="8.5" letterSpacing="1">LAYERS</text>
              <text x="24" y="40" fontSize="8.5">A-WALL</text>
              <text x="24" y="52" fontSize="8.5">A-DIMS</text>
              <text x="24" y="64" fontSize="8.5">S-GRID</text>
            </>
          )}
        </g>
        {t === "cad" && (
          <g className="f" style={{ animationDelay: "1.1s" }}>
            <rect x="6" y="36.5" width="12" height="3" fill="#f2efe6" />
            <rect x="6" y="48.5" width="12" height="3" fill="#ffc400" />
            <rect x="6" y="60.5" width="12" height="3" fill="rgba(255,196,0,0.45)" />
          </g>
        )}

        {/* title block */}
        <g className="f" style={{ animationDelay: "1.15s" }}>
          <rect x="0.5" y="166" width="319" height="23" fill="rgba(255,196,0,0.07)" stroke="rgba(255,196,0,0.45)" />
          <path d="M92 166V189M216 166V189" stroke="rgba(255,196,0,0.45)" />
          <text x="12" y="181" fill="#ffc400" fontSize="10" fontWeight="700" fontFamily={MONO}>
            {track.code}
          </text>
          <text x="154" y="181" textAnchor="middle" fill="#f2efe6" fontSize="10.5" fontFamily={KUFI}>
            {track.title}
          </text>
          <text x="308" y="181" textAnchor="end" fill="rgba(242,239,230,0.65)" fontSize="9" fontFamily={MONO}>
            R1 · DWG
          </text>
        </g>
      </svg>

      <style>{`
        .bp .d { stroke-dasharray: 1; stroke-dashoffset: 1; animation: bp-draw 1s cubic-bezier(.65,0,.35,1) forwards; }
        .bp .f { opacity: 0; animation: bp-fade .5s ease-out forwards; }
        @keyframes bp-draw { to { stroke-dashoffset: 0; } }
        @keyframes bp-fade { to { opacity: 1; } }
        @media (prefers-reduced-motion: reduce) { .bp .d { animation: none; stroke-dashoffset: 0; } .bp .f { animation: none; opacity: 1; } }
      `}</style>
    </div>
  );
}

/* ------------------------------------------------------------------ detail */
export default function Tracks() {
  const [activeId, setActiveId] = useState(tracks[0].id);
  const active = tracks.find((t) => t.id === activeId) ?? tracks[0];
  const activeIdx = tracks.findIndex((t) => t.id === activeId);

  const head = (label: string, en: string) => (
    <h4 className="mb-3 flex items-center gap-2 font-mono text-[10.5px] font-bold tracking-[0.25em] text-safety uppercase">
      <span className="h-px w-6 bg-safety" aria-hidden />
      {label}
      <span className="text-fog/60 normal-case tracking-[0.15em]">{en}</span>
    </h4>
  );

  return (
    <SectionShell id="tracks" className="relative overflow-hidden">
      <div className="absolute inset-0 contour-lines" aria-hidden />
      <div className="relative">
        <SectionHead code="SEC·02" sub={sections.tracks.sub} title={sections.tracks.title} desc={sections.tracks.desc} />

        {/* pipeline */}
        <Reveal>
          <div className="mb-10 border border-line bg-coal/80 p-4 backdrop-blur-sm clip-plate md:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] tracking-[0.3em] text-fog uppercase">The Pipeline</span>
              <span className="text-[12px] text-fog">كل مسار يسلّم للتالي — انقر أي محطة</span>
            </div>
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              {tracks.map((t, i) => {
                const Icon = trackIcon[t.icon];
                const isActive = t.id === activeId;
                return (
                  <div key={t.id} className="flex flex-1 items-center gap-2 md:flex-col md:gap-0">
                    <button
                      type="button"
                      onClick={() => setActiveId(t.id)}
                      className={cn(
                        "group relative flex w-full items-center gap-3 border p-3.5 text-start transition-all duration-300 clip-plate-sm md:flex-col md:gap-2 md:p-4 md:text-center",
                        isActive
                          ? "border-safety bg-safety text-ink shadow-[0_0_36px_-8px_rgba(255,196,0,0.5)]"
                          : "border-line bg-steel/60 text-paper hover:border-safety/60 hover:bg-steel"
                      )}
                      aria-pressed={isActive}
                    >
                      <Icon
                        className={cn(
                          "size-6 shrink-0 transition-transform duration-300 group-hover:scale-110",
                          isActive ? "text-ink" : "text-safety"
                        )}
                      />
                      <span className="min-w-0">
                        <span className={cn("block font-mono text-[9.5px] tracking-[0.2em]", isActive ? "text-ink/70" : "text-fog")}>
                          {t.code}
                        </span>
                        <span className="block truncate font-display text-[14px] font-bold md:text-[15px]">{t.title}</span>
                      </span>
                    </button>
                    {i < tracks.length - 1 && (
                      <span className="hidden shrink-0 px-1 text-safety/70 md:block" aria-hidden>
                        <IconArrow className="size-4" />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* detail panel */}
        <Reveal delay={100}>
          <div className="relative border border-line bg-steel/30 p-5 backdrop-blur-sm clip-plate md:p-8">
            <span className="pointer-events-none absolute left-5 top-4 font-mono text-[10px] tracking-[0.3em] text-fog/60" dir="ltr">
              {String(activeIdx + 1).padStart(2, "0")} / 04
            </span>

            <div key={active.id} className="panel-swap grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_340px]">
              {/* narrative + capabilities */}
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="bg-safety px-2.5 py-1 font-mono text-[10.5px] font-bold tracking-widest text-ink">{active.code}</span>
                  <span className="font-mono text-[11px] tracking-[0.25em] text-fog uppercase" dir="ltr">
                    {active.subtitle}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-extrabold text-paper md:text-3xl">{active.title}</h3>
                <p className="mt-3 max-w-2xl text-[14.5px] leading-[1.95] text-fog">{active.description}</p>

                <div className="mt-7">
                  {head("القدرات", "Capabilities")}
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {active.capabilities.map((c) => (
                      <li key={c} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-paper/90">
                        <span className="mt-0.5 grid size-5 shrink-0 place-items-center bg-safety/15 text-safety clip-plate-sm">
                          <IconCheck className="size-3" />
                        </span>
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="#projects"
                  onClick={() => projectBus.dispatchEvent(new CustomEvent<string>("filter", { detail: active.id }))}
                  className="group mt-8 inline-flex items-center gap-3 border border-safety/50 bg-safety/[0.08] px-5 py-3 text-[13.5px] font-bold text-safety transition-colors hover:bg-safety hover:text-ink clip-plate-sm"
                >
                  شاهد نماذج هذا المسار
                  <IconArrow className="size-4 transition-transform duration-300 group-hover:-translate-x-1" />
                </a>
              </div>

              {/* drawing sheet + facts */}
              <div className="space-y-6">
                <Blueprint track={active} />

                <div>
                  {head("الأدوات", "Tools")}
                  <div className="flex flex-wrap gap-2">
                    {active.tools.map((tl) => (
                      <span key={tl} className="border border-line bg-coal px-3 py-1.5 font-mono text-[11.5px] tracking-wide text-paper clip-plate-sm">
                        {tl}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  {head("المخرجات", "Deliverables")}
                  <div className="grid grid-cols-2 gap-2">
                    {active.deliverables.map((d) => (
                      <span key={d} className="border border-safety/45 bg-safety/10 px-3 py-2 text-[12px] font-semibold text-safety clip-plate-sm">
                        {d}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  {head("الأدوار الوظيفية", "Roles")}
                  <div className="flex flex-wrap gap-2">
                    {active.roles.map((r) => (
                      <span key={r} className="border border-fog/30 px-3 py-1.5 text-[12px] text-fog clip-plate-sm">
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </SectionShell>
  );
}
