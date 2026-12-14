import { profile, sections } from "../data";
import { Reveal } from "../hooks";
import { SectionHead, SectionShell } from "./Section";
import { principleIcon, IconLinkedIn, IconArrow } from "./Icons";

export default function Profile() {
  return (
    <SectionShell id="profile" className="relative overflow-hidden">
      <div className="absolute inset-0 contour-lines" aria-hidden />
      <div className="absolute -right-40 bottom-0 size-[420px] rounded-full bg-safety/[0.04] blur-[110px]" aria-hidden />

      <div className="relative">
        <SectionHead code="SEC·06" sub={sections.profile.sub} title={sections.profile.title} desc={sections.profile.desc} />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* narrative */}
          <div className="lg:col-span-7">
            <Reveal>
              <p className="text-[15px] leading-[2.05] text-fog">{profile.profile_p1}</p>
            </Reveal>
            <Reveal delay={100}>
              <p className="mt-5 text-[15px] leading-[2.05] text-fog">{profile.profile_p2}</p>
            </Reveal>

            <Reveal delay={180}>
              <div className="relative mt-8 border-r-4 border-safety bg-safety/[0.07] p-5 clip-plate-sm">
                <span className="font-mono text-[10px] tracking-[0.3em] text-safety uppercase">Honesty Note</span>
                <p className="mt-2 text-[14px] font-semibold leading-[1.95] text-paper">{profile.honesty_note}</p>
              </div>
            </Reveal>

            <Reveal delay={240}>
              <figure className="relative mt-10 pr-8">
                <span className="absolute -top-8 right-0 select-none font-display text-[110px] font-black leading-none text-safety/20" aria-hidden>
                  ”
                </span>
                <blockquote className="relative font-display text-xl font-extrabold leading-[1.7] text-paper md:text-2xl">
                  {profile.quote}
                </blockquote>
                <figcaption className="mt-4 font-mono text-[10.5px] tracking-[0.3em] text-fog uppercase">
                  — {profile.name} · مبدأ العمل
                </figcaption>
              </figure>
            </Reveal>

            {/* principles */}
            <div className="mt-10 space-y-4">
              {profile.principles.map((pr, i) => {
                const Icon = principleIcon[pr.icon];
                return (
                  <Reveal key={pr.title} delay={i * 110} from="start">
                    <div className="group flex items-start gap-5 border border-line bg-steel/40 p-5 clip-plate-sm transition-all duration-400 hover:border-safety/50 hover:bg-steel/70">
                      <span className="grid size-12 shrink-0 place-items-center bg-safety text-ink clip-plate-sm transition-transform duration-500 group-hover:-rotate-6">
                        <Icon className="size-6" />
                      </span>
                      <div>
                        <h4 className="font-display text-base font-bold text-paper">{pr.title}</h4>
                        <p className="mt-1.5 text-[13.5px] leading-[1.9] text-fog">{pr.desc}</p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>

          {/* facts panel */}
          <div className="lg:col-span-5">
            <Reveal from="end" delay={150}>
              <div className="relative border border-line bg-coal/80 clip-plate backdrop-blur-sm">
                <div className="hazard-solid h-2.5 w-full" aria-hidden />
                <div className="p-6 md:p-7">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-extrabold text-paper">نظرة شاملة</h3>
                    <span className="font-mono text-[10px] tracking-[0.3em] text-safety uppercase">Fact Sheet</span>
                  </div>
                  <dl className="mt-5 divide-y divide-line">
                    {profile.facts.map((f) => (
                      <div key={f.label} className="grid grid-cols-[96px_1fr] gap-3 py-3.5">
                        <dt className="text-[12px] font-semibold text-fog">{f.label}</dt>
                        <dd className="text-[13px] font-medium leading-relaxed text-paper">{f.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </Reveal>

            <Reveal from="end" delay={260}>
              <div className="mt-5 border border-line bg-steel/40 p-6 clip-plate md:p-7">
                <h3 className="font-display text-base font-extrabold text-paper">الأدوار الوظيفية المستهدفة</h3>
                <ul className="mt-4 space-y-3">
                  {profile.target_roles.map((r) => (
                    <li key={r} className="group flex items-center gap-3 text-[13.5px] text-paper/90">
                      <span className="grid size-5 shrink-0 place-items-center text-safety transition-transform duration-300 group-hover:rotate-90">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-4">
                          <circle cx="12" cy="12" r="6" />
                          <path d="M12 2v5M12 17v5M2 12h5M17 12h5" />
                        </svg>
                      </span>
                      {r}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-5">
                  {profile.work_types.map((w) => (
                    <span key={w} className="border border-safety/40 bg-safety/10 px-3 py-1.5 text-[11.5px] font-semibold text-safety clip-plate-sm">
                      {w}
                    </span>
                  ))}
                </div>
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noreferrer"
                  className="group mt-6 flex items-center justify-between border border-line bg-coal px-5 py-4 clip-plate-sm transition-all duration-300 hover:border-safety/60 hover:bg-steel"
                >
                  <span className="flex items-center gap-3 text-[13.5px] font-bold text-paper">
                    <IconLinkedIn className="size-4.5 text-safety" />
                    تواصل من الملف المهني
                  </span>
                  <IconArrow className="size-4 text-safety transition-transform duration-300 group-hover:-translate-x-1" />
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
