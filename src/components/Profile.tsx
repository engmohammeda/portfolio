import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { BadgeCheck, Quote } from 'lucide-react';
import { images, profile, sections } from '../data';
import { Eyebrow, Reveal, RollButton, ScrollWordReveal, type RevealSegment } from './ui';

const MANIFESTO_SEGMENTS: RevealSegment[] = [
  { text: 'أنا محمد البخيتي، مساح مساحة وطرق. أنهيت' },
  { text: 'دبلوم عامين', accent: true },
  { text: 'ثم دورة عملية مكثفة شهراً كاملاً على مختلف الأجهزة المساحية. أملِك سلسلة مهارات متكاملة' },
  { text: 'من الميدان إلى الملف المعتمد', accent: true },
  { text: '— أوقّع في الموقع، وأرسم في AutoCAD، وأحصر الكميات، وأُخرج التقرير.' },
];

export function Profile() {
  const bannerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ['start end', 'end start'],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);

  return (
    <section id="profile" className="relative bg-black py-24 sm:py-32 lg:py-40">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <Reveal>
          <Eyebrow index="01" label={sections.profile.sub} />
        </Reveal>

        {/* البيان الافتتاحي بكشف كلمة-بكلمة مع التمرير */}
        <ScrollWordReveal
          segments={MANIFESTO_SEGMENTS}
          className="mt-10 max-w-5xl font-display text-[clamp(1.6rem,3.3vw,3rem)] leading-[1.58] font-medium sm:mt-12"
        />

        {/* شبكة التفاصيل غير المتماثلة */}
        <div className="mt-20 grid grid-cols-1 gap-12 border-t border-white/10 pt-14 lg:mt-28 lg:grid-cols-12 lg:gap-16">
          {/* العمود الأيمن: السرد + مبادئ العمل */}
          <div className="lg:col-span-7">
            <Reveal className="space-y-5 text-base leading-[1.95] text-fg/70 sm:text-[17px]">
              <p>{profile.profileP1}</p>
              <p>{profile.profileP2}</p>
              <p className="flex items-start gap-2.5 pt-2 text-xs leading-relaxed text-muted">
                <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-safety" />
                {profile.honestyNote}
              </p>
            </Reveal>

            <div className="mt-14">
              <Reveal>
                <h3 className="text-sm font-medium text-muted">كيف أعمل</h3>
              </Reveal>
              <ol className="mt-5 divide-y divide-white/10 border-y border-white/10">
                {profile.principles.map((p, i) => (
                  <Reveal key={p.title} delay={i * 0.08}>
                    <li className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-12 sm:items-baseline">
                      <span className="mono text-right text-xs text-safety sm:col-span-1" dir="ltr">
                        0{i + 1}
                      </span>
                      <h4 className="font-display text-lg font-semibold text-fg sm:col-span-4">
                        {p.title}
                      </h4>
                      <p className="text-sm leading-[1.85] text-muted sm:col-span-7">{p.desc}</p>
                    </li>
                  </Reveal>
                ))}
              </ol>
            </div>
          </div>

          {/* العمود الأيسر: بطاقة الهوية المهنية */}
          <div className="lg:col-span-5">
            <Reveal delay={0.1}>
              <div className="rounded-[28px] border border-white/12 bg-surface p-6 sm:rounded-[34px] sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="micro-en text-muted" dir="ltr">
                      PROFILE · ID
                    </span>
                    <h3 className="mt-2 font-display text-2xl font-bold text-fg">{profile.name}</h3>
                    <p className="mono mt-1 text-right text-xs text-muted" dir="ltr">
                      {profile.nameEn}
                    </p>
                  </div>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-safety font-display text-sm font-bold text-ink">
                    {profile.monogram}
                  </span>
                </div>

                <dl className="mt-7 divide-y divide-white/8 border-y border-white/8">
                  {profile.facts.map((f) => (
                    <div
                      key={f.label}
                      className="flex items-baseline justify-between gap-4 py-3"
                    >
                      <dt className="shrink-0 text-xs text-muted">{f.label}</dt>
                      <dd className="text-end text-sm font-medium text-fg/90">{f.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-7">
                  <p className="text-xs font-medium text-muted">الوظيفة التي أبحث عنها الآن</p>
                  <ul className="mt-3 space-y-2">
                    {profile.targetRoles.map((r) => (
                      <li key={r} className="flex items-center gap-2.5 text-sm text-fg/85">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-safety" />
                        {r}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {profile.workTypes.map((w) => (
                      <span
                        key={w}
                        className="rounded-full border border-white/12 px-3 py-1 text-xs text-muted"
                      >
                        {w}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-white/8 pt-5 text-xs">
                  <span className="inline-flex items-center gap-2 text-fg/80">
                    <span className="h-2 w-2 rounded-full bg-safety animate-dot" />
                    {profile.availability}
                  </span>
                  <span className="mono text-[11px] text-muted" dir="ltr">
                    REV {profile.updated}
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* بانر الاقتباس مع حركة بارالاكس */}
        <Reveal className="mt-20 lg:mt-28">
          <div
            ref={bannerRef}
            className="relative h-[420px] overflow-hidden rounded-[28px] border border-white/10 sm:h-[480px] sm:rounded-[40px] lg:h-[540px] lg:rounded-[48px]"
          >
            <motion.img
              src={images.manifestoScene}
              alt=""
              style={{ y: imgY }}
              className="absolute inset-0 h-[120%] w-full -top-[10%] object-cover object-center will-change-transform"
              loading="lazy"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(270deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.72) 48%, rgba(0,0,0,0.2) 100%)',
              }}
            />
            <div className="relative z-10 flex h-full items-center p-7 sm:p-12 lg:p-16">
              <div className="max-w-2xl">
                <Eyebrow index="02" label={sections.manifesto.sub} />
                <Quote className="mt-6 h-7 w-7 text-safety/70" />
                <blockquote className="mt-3 font-display text-2xl leading-[1.5] font-semibold text-fg sm:text-4xl lg:text-[2.6rem]">
                  {profile.quote}
                </blockquote>
                <p className="mt-4 text-sm leading-[1.85] text-fg/75 sm:text-base">
                  {sections.manifesto.desc}
                </p>
                <div className="mt-7">
                  <RollButton href="#offer" variant="safety" size="md">
                    لنبدأ الاتفاق
                  </RollButton>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
