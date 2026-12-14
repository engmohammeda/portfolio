import { instruments, sections } from "../data";
import { Reveal } from "../hooks";
import { SectionHead, SectionShell } from "./Section";
import { IconCheck } from "./Icons";

export default function Instruments() {
  return (
    <SectionShell id="instruments" className="relative overflow-hidden">
      <div className="absolute inset-0 contour-lines" aria-hidden />
      <div className="relative">
        <SectionHead
          code="SEC·04"
          sub={sections.instruments.sub}
          title={sections.instruments.title}
          desc={sections.instruments.desc}
        />

        <div className="grid gap-5 md:grid-cols-3">
          {instruments.map((inst, i) => (
            <Reveal key={inst.name_en} delay={i * 130} from="up">
              <article className="group relative h-full border border-line bg-steel/40 clip-plate transition-all duration-500 hover:-translate-y-1.5 hover:border-safety/55 hover:shadow-[0_28px_60px_-28px_rgba(255,196,0,0.3)]">
                <div className="relative overflow-hidden">
                  <img
                    src={inst.image}
                    alt={inst.name}
                    loading="lazy"
                    className="img-tech aspect-[4/2.9] w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-steel via-transparent to-transparent" aria-hidden />
                  <span className="absolute left-4 top-4 select-none font-mono text-6xl font-bold text-stroke-safety opacity-80" aria-hidden>
                    0{i + 1}
                  </span>
                  <span className="absolute bottom-4 right-4 bg-ink/85 px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.2em] text-safety backdrop-blur-sm clip-plate-sm">
                    {inst.name_en}
                  </span>
                  {/* corner brackets */}
                  <span className="absolute right-3 top-3 h-5 w-5 border-r-2 border-t-2 border-safety/70 transition-all duration-500 group-hover:h-7 group-hover:w-7" aria-hidden />
                  <span className="absolute bottom-3 left-3 h-5 w-5 border-b-2 border-l-2 border-safety/70 transition-all duration-500 group-hover:h-7 group-hover:w-7" aria-hidden />
                </div>

                <div className="p-6">
                  <h3 className="font-display text-xl font-extrabold text-paper">{inst.name}</h3>
                  <p className="mt-3 min-h-20 text-[13px] leading-[1.95] text-fog">{inst.description}</p>
                  <ul className="mt-4 space-y-2.5 border-t border-line pt-4">
                    {inst.specs.map((s) => (
                      <li key={s} className="flex items-center gap-2.5 text-[12.5px] font-medium text-paper/85">
                        <span className="grid size-5 shrink-0 place-items-center bg-safety/15 text-safety clip-plate-sm">
                          <IconCheck className="size-3" />
                        </span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
                <span className="absolute inset-x-0 bottom-0 h-[3px] origin-right scale-x-0 bg-safety transition-transform duration-500 group-hover:scale-x-100" aria-hidden />
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={200}>
          <p className="mt-8 text-center font-mono text-[11px] tracking-[0.25em] text-fog/70 uppercase">
            تدربت عليها عملياً — دورة الشهر المكثفة · رفع · توقيع · مناسيب
          </p>
        </Reveal>
      </div>
    </SectionShell>
  );
}
