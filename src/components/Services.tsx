import { sections, services, servicesNote, serviceSteps } from "../data";
import { Reveal } from "../hooks";
import { SectionHead, SectionShell } from "./Section";
import { IconArrow, IconWhatsapp } from "./Icons";

export default function Services() {
  return (
    <SectionShell id="services" className="relative overflow-hidden bg-coal">
      <div className="absolute inset-0 blueprint-grid opacity-40" aria-hidden />
      <div className="relative">
        <SectionHead code="SEC·07" sub={sections.services.sub} title={sections.services.title} desc={sections.services.desc} />

        {/* service rows */}
        <div className="border border-line bg-steel/30 clip-plate">
          {services.map((s, i) => (
            <Reveal key={s.code} delay={i * 60}>
              <div className="group relative grid gap-4 border-b border-line p-6 transition-colors duration-400 last:border-b-0 hover:bg-steel/70 md:grid-cols-[110px_1fr] md:gap-8 md:p-7 lg:grid-cols-[110px_1.2fr_1fr]">
                <span className="absolute inset-y-0 right-0 w-[3px] origin-top scale-y-0 bg-safety transition-transform duration-500 group-hover:scale-y-100" aria-hidden />
                <div className="flex items-start gap-4 md:block">
                  <span className="font-mono text-[13px] font-bold tracking-widest text-safety">{s.code}</span>
                  <span className="mt-1 block font-mono text-[10px] tracking-widest text-fog/60">{String(i + 1).padStart(2, "0")}/06</span>
                </div>
                <div>
                  <h3 className="font-display text-lg font-extrabold text-paper transition-colors duration-300 group-hover:text-safety">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-[1.9] text-fog">{s.description}</p>
                </div>
                <div className="flex flex-col justify-center gap-3">
                  <div className="flex flex-wrap gap-2">
                    {s.deliverables.map((d) => (
                      <span key={d} className="border border-line bg-coal px-2.5 py-1 font-mono text-[10.5px] tracking-wide text-paper/85 clip-plate-sm">
                        {d}
                      </span>
                    ))}
                  </div>
                  <span className="text-[11.5px] text-fog/80">{s.note}</span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* steps */}
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {serviceSteps.map((st, i) => (
            <Reveal key={st.title} delay={i * 120}>
              <div className="relative h-full border border-line bg-steel/40 p-6 clip-plate-sm transition-all duration-400 hover:border-safety/50">
                <span className="absolute left-5 top-4 font-mono text-5xl font-bold text-stroke-safety" aria-hidden>
                  {i + 1}
                </span>
                <span className="font-mono text-[10px] tracking-[0.3em] text-safety uppercase">Step 0{i + 1}</span>
                <h4 className="mt-3 font-display text-base font-bold text-paper">{st.title}</h4>
                <p className="mt-2 text-[13px] leading-[1.9] text-fog">{st.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={150}>
          <div className="mt-10 flex flex-col items-center justify-between gap-5 border border-safety/35 bg-safety/[0.06] p-6 clip-plate md:flex-row md:p-7">
            <p className="text-[14px] font-semibold leading-relaxed text-paper">{servicesNote}</p>
            <a
              href="https://wa.me/966566743293"
              target="_blank"
              rel="noreferrer"
              className="btn-sweep inline-flex shrink-0 items-center gap-2.5 bg-safety px-6 py-3.5 text-[13.5px] font-bold text-ink clip-plate-sm transition-colors hover:bg-amber"
            >
              <IconWhatsapp className="size-4.5" />
              أرسل تفاصيل مباشرة
              <IconArrow className="size-3.5" />
            </a>
          </div>
        </Reveal>
      </div>
    </SectionShell>
  );
}
