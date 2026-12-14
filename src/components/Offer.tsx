import { useState } from "react";
import { cn } from "../utils/cn";
import { offer, offerTerms, sections, imgHelmet } from "../data";
import { Reveal } from "../hooks";
import { SectionHead, SectionShell } from "./Section";
import { offerIcon, IconCheck, IconPlus, IconArrow, IconHelmet, IconWhatsapp } from "./Icons";

export default function Offer() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <SectionShell id="offer" className="relative overflow-hidden bg-coal">
      <div className="absolute inset-0 blueprint-grid opacity-50" aria-hidden />
      <div className="absolute -left-40 top-20 size-[480px] rounded-full bg-safety/[0.05] blur-[120px]" aria-hidden />

      <div className="relative">
        <SectionHead code="SEC·01" sub={sections.offer.sub} title={sections.offer.title} desc={sections.offer.desc} />

        {/* intro block */}
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <Reveal>
              <span className="inline-flex items-center gap-2 border border-safety/40 bg-safety/10 px-4 py-2 font-mono text-[10.5px] font-bold tracking-[0.22em] text-safety uppercase clip-plate-sm">
                <IconHelmet className="size-4" />
                {offer.badge}
              </span>
            </Reveal>
            <Reveal delay={100}>
              <p className="mt-6 text-[15.5px] leading-[2] text-fog">{offer.pitch}</p>
            </Reveal>
            <Reveal delay={180}>
              <div className="relative mt-7 border-r-4 border-safety bg-safety/[0.07] p-5 clip-plate-sm">
                <p className="font-display text-lg font-bold leading-relaxed text-paper">{offer.dignity}</p>
              </div>
            </Reveal>

            {/* steps */}
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {offer.steps.map((s, i) => (
                <Reveal key={s.title} delay={i * 130}>
                  <div className="group relative h-full border border-line bg-steel/50 p-5 clip-plate-sm transition-all duration-400 hover:border-safety/50 hover:bg-steel">
                    <span className="font-mono text-[10px] tracking-[0.2em] text-safety uppercase">{s.day}</span>
                    <h4 className="mt-2 font-display text-base font-bold text-paper">{s.title}</h4>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-fog">{s.desc}</p>
                    {i < 2 && (
                      <IconArrow className="absolute -left-4 top-1/2 z-10 hidden size-4 -translate-y-1/2 text-safety/60 sm:block" />
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* helmet visual */}
          <div className="lg:col-span-5">
            <Reveal from="scale" delay={150}>
              <div className="group relative">
                <div className="absolute -inset-3 border border-safety/25 clip-plate" aria-hidden />
                <div className="relative overflow-hidden clip-plate">
                  <img
                    src={imgHelmet}
                    alt="خوذة سلامة على خريطة مساحية — فترة المرافقة"
                    className="img-tech aspect-[4/3.4] w-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent" aria-hidden />
                  <div className="absolute bottom-0 inset-x-0 flex items-end justify-between p-5">
                    <div>
                      <div className="font-mono text-[10px] tracking-[0.3em] text-safety uppercase">Site Kit · Ready</div>
                      <div className="mt-1 font-display text-xl font-extrabold text-paper">عدة الميدان جاهزة</div>
                    </div>
                    <div className="hazard-solid h-2.5 w-24 opacity-90" aria-hidden />
                  </div>
                  <div className="absolute right-4 top-4 border border-paper/20 bg-ink/70 px-3 py-1.5 font-mono text-[10px] tracking-widest text-paper backdrop-blur-sm clip-plate-sm">
                    7 — 30 DAYS
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* terms grid */}
        <div className="mt-16 md:mt-20">
          <Reveal>
            <div className="mb-8 flex items-center gap-4">
              <h3 className="font-display text-xl font-extrabold text-paper md:text-2xl">شروط المرافقة الستة</h3>
              <span className="h-px flex-1 bg-line" />
              <span className="font-mono text-[10px] tracking-[0.3em] text-fog uppercase">Terms · Written</span>
            </div>
          </Reveal>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {offerTerms.map((t, i) => {
              const Icon = offerIcon[t.icon];
              return (
                <Reveal key={t.num} delay={(i % 3) * 110}>
                  <article className="group relative h-full border border-line bg-steel/40 p-6 clip-plate transition-all duration-500 hover:-translate-y-1.5 hover:border-safety/60 hover:bg-steel/80 hover:shadow-[0_24px_50px_-24px_rgba(255,196,0,0.25)]">
                    <span
                      className="pointer-events-none absolute -top-4 left-4 select-none font-mono text-[84px] font-bold leading-none text-stroke-safety opacity-70 transition-opacity duration-500 group-hover:opacity-100"
                      aria-hidden
                    >
                      {t.num}
                    </span>
                    <span className="relative grid size-12 place-items-center bg-safety text-ink clip-plate-sm transition-transform duration-500 group-hover:rotate-[8deg]">
                      <Icon className="size-6" />
                    </span>
                    <h4 className="relative mt-5 font-display text-[17px] font-bold leading-snug text-paper">{t.title}</h4>
                    <p className="relative mt-3 text-[13.5px] leading-[1.95] text-fog">{t.body}</p>
                    <span className="absolute inset-y-0 right-0 w-[3px] origin-top scale-y-0 bg-safety transition-transform duration-500 group-hover:scale-y-100" aria-hidden />
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>

        {/* gains */}
        <div className="mt-16 grid gap-4 md:mt-20 md:grid-cols-2">
          {[
            { title: offer.company_title, items: offer.company_gains, accent: true },
            { title: offer.me_title, items: offer.me_gains, accent: false },
          ].map((panel, pi) => (
            <Reveal key={panel.title} delay={pi * 140} from={pi === 0 ? "start" : "end"}>
              <div
                className={cn(
                  "h-full border p-7 clip-plate md:p-8",
                  panel.accent ? "border-safety/50 bg-safety/[0.06]" : "border-line bg-steel/40"
                )}
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-display text-lg font-extrabold text-paper md:text-xl">{panel.title}</h4>
                  <span className={cn("font-mono text-[10px] tracking-[0.3em] uppercase", panel.accent ? "text-safety" : "text-fog")}>
                    {panel.accent ? "FOR COMPANY" : "FOR ME"}
                  </span>
                </div>
                <ul className="mt-6 space-y-4">
                  {panel.items.map((g) => (
                    <li key={g} className="flex items-start gap-3">
                      <span className={cn("mt-0.5 grid size-6 shrink-0 place-items-center clip-plate-sm", panel.accent ? "bg-safety text-ink" : "bg-plate text-safety")}>
                        <IconCheck className="size-3.5" />
                      </span>
                      <span className="text-[14px] leading-relaxed text-fog">{g}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>

        {/* FAQ */}
        <div className="mx-auto mt-16 max-w-3xl md:mt-20">
          <Reveal>
            <div className="mb-8 text-center">
              <h3 className="font-display text-xl font-extrabold text-paper md:text-2xl">أسئلة يجيب عليها الاتفاق قبل أن تسأل</h3>
              <span className="mt-2 block font-mono text-[10px] tracking-[0.35em] text-fog uppercase">FAQ — No Hidden Terms</span>
            </div>
          </Reveal>
          <div className="space-y-3">
            {offer.faqs.map((f, i) => {
              const open = openFaq === i;
              return (
                <Reveal key={f.q} delay={i * 70}>
                  <div className={cn("border transition-colors duration-300 clip-plate-sm", open ? "border-safety/50 bg-steel/70" : "border-line bg-steel/30 hover:border-fog/40")}>
                    <button
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start md:px-6"
                      onClick={() => setOpenFaq(open ? null : i)}
                      aria-expanded={open}
                    >
                      <span className="flex items-center gap-4">
                        <span className={cn("font-mono text-xs font-bold", open ? "text-safety" : "text-fog")}>Q{i + 1}</span>
                        <span className="font-display text-[15px] font-bold text-paper md:text-base">{f.q}</span>
                      </span>
                      <span className={cn("grid size-8 shrink-0 place-items-center border transition-all duration-300 clip-plate-sm", open ? "rotate-45 border-safety bg-safety text-ink" : "border-line text-fog")}>
                        <IconPlus className="size-4" />
                      </span>
                    </button>
                    <div className={cn("acc-body", open && "open")}>
                      <div className="acc-inner">
                        <p className="border-t border-line/70 px-5 pb-5 pt-4 text-[14px] leading-[1.95] text-fog md:px-6">{f.a}</p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        {/* footnote + CTA */}
        <Reveal delay={100}>
          <div className="mt-14 flex flex-col items-center gap-5 text-center">
            <a
              href="#contact"
              className="btn-sweep group inline-flex items-center gap-3 bg-safety px-10 py-4.5 font-display text-lg font-extrabold text-ink clip-plate transition-colors hover:bg-amber"
            >
              {offer.cta}
              <IconArrow className="size-5 transition-transform duration-300 group-hover:-translate-x-1.5" />
            </a>
            <a
              href={
                "https://wa.me/966566743293?text=" +
                encodeURIComponent("مرحباً محمد، لنبدأ الاتفاق بخصوص فترة المرافقة (أسبوع — أو شهر كحد أقصى).")
              }
              target="_blank"
              rel="noreferrer"
              className="btn-sweep inline-flex items-center gap-2.5 border border-safety/60 bg-safety/10 px-7 py-3.5 text-[14px] font-bold text-safety transition-colors hover:bg-safety hover:text-ink clip-plate-sm"
            >
              <IconWhatsapp className="size-5" />
              أو ابدأ الاتفاق مباشرة على واتساب
            </a>
            <p className="max-w-xl text-[12.5px] leading-relaxed text-fog/80">{offer.footnote}</p>
          </div>
        </Reveal>
      </div>
    </SectionShell>
  );
}
