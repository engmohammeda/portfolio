import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowUpLeft } from 'lucide-react';

export const EASE_EXPO = [0.16, 1, 0.3, 1] as const;
export const EASE_REVEAL = [0.25, 0.1, 0.25, 1] as const;

/** شعار هندسي مصغّر — علامة تصويب ونقطة مرجع */
export function BrandMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <circle cx="16" cy="16" r="10.5" stroke="#FFD100" strokeWidth="1.8" />
      <path
        d="M16 2.5V8M16 24V29.5M2.5 16H8M24 16H29.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16" r="2.2" fill="#FFD100" />
    </svg>
  );
}

/** رقم يبدأ بعلامة + — يُعرض باتجاه لاتيني حتى تبقى الإشارة قبل الرقم */
export function Num({ v }: { v: string }) {
  const m = v.match(/^(\+\d[\d,.]*)(.*)$/);
  if (!m) return <>{v}</>;
  return (
    <>
      <bdi dir="ltr">{m[1]}</bdi>
      {m[2]}
    </>
  );
}

/** كشف تدريجي لطيف عند الدخول في مجال الرؤية */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-70px' }}
      transition={{ duration: 0.72, delay, ease: EASE_REVEAL }}
    >
      {children}
    </motion.div>
  );
}

/** سطر تعريفي صغير فوق عناوين الأقسام — بدون شدّ أحرف على النص العربي */
export function Eyebrow({
  index,
  label,
  tone = 'dark',
}: {
  index: string;
  label: string;
  tone?: 'dark' | 'light';
}) {
  const isLight = tone === 'light';
  return (
    <div className="inline-flex items-center gap-3">
      <span
        className={`mono text-xs font-medium ${isLight ? 'text-ink' : 'text-safety'}`}
        dir="ltr"
      >
        [ {index} ]
      </span>
      <span className={`h-px w-8 ${isLight ? 'bg-ink/25' : 'bg-white/20'}`} />
      <span
        className={`micro-en ${isLight ? 'text-ink-muted' : 'text-muted'}`}
        dir="ltr"
      >
        {label}
      </span>
    </div>
  );
}

/** ترويسة قسم متوازنة */
export function SectionHead({
  index,
  sub,
  title,
  desc,
  tone = 'dark',
  className = '',
}: {
  index: string;
  sub: string;
  title: string;
  desc?: string;
  tone?: 'dark' | 'light';
  className?: string;
}) {
  const isLight = tone === 'light';
  return (
    <Reveal className={`max-w-3xl ${className}`}>
      <Eyebrow index={index} label={sub} tone={tone} />
      <h2
        className={`mt-5 font-display text-3xl leading-[1.3] font-bold sm:text-4xl lg:text-[3rem] ${
          isLight ? 'text-ink' : 'text-fg'
        }`}
      >
        {title}
      </h2>
      {desc && (
        <p
          className={`mt-4 max-w-2xl text-base leading-[1.85] sm:text-[17px] ${
            isLight ? 'text-ink-muted' : 'text-muted'
          }`}
        >
          {desc}
        </p>
      )}
    </Reveal>
  );
}

/** زر كبسولة بالتفاف النص مع دائرة سهم دوّارة */
export function RollButton({
  children,
  href,
  onClick,
  type = 'button',
  variant = 'safety',
  size = 'md',
  external = false,
  className = '',
}: {
  children: string;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  variant?: 'safety' | 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  external?: boolean;
  className?: string;
}) {
  const pad =
    size === 'sm'
      ? 'py-1.5 ps-4 pe-1.5 text-[13px]'
      : size === 'lg'
        ? 'py-2.5 ps-7 pe-2.5 text-[15px]'
        : 'py-2 ps-5 pe-2 text-[14px]';

  const chipSize =
    size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';

  const style =
    variant === 'safety'
      ? 'bg-safety text-ink hover:bg-safety-soft shadow-[0_8px_28px_-10px_rgba(255,209,0,0.55)]'
      : variant === 'dark'
        ? 'bg-ink text-fg hover:bg-[#1a1a1e] shadow-[0_10px_28px_-12px_rgba(0,0,0,0.45)]'
        : 'bg-fg text-ink hover:bg-white shadow-[0_8px_28px_-12px_rgba(255,255,255,0.3)]';

  const chipStyle =
    variant === 'safety'
      ? 'bg-ink text-safety'
      : variant === 'dark'
        ? 'bg-safety text-ink'
        : 'bg-ink text-fg';

  const content = (
    <>
      <span className="btn-roll__label">
        <span className="btn-roll__inner">
          <span>{children}</span>
          <span aria-hidden="true">{children}</span>
        </span>
      </span>
      <span className={`btn-roll__chip ${chipSize} ${chipStyle}`} aria-hidden="true">
        <ArrowUpLeft className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      </span>
    </>
  );

  const cls = `btn-roll ${pad} ${style} ${className}`;
  if (href) {
    return (
      <a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noreferrer' : undefined}
        className={cls}
      >
        {content}
      </a>
    );
  }
  return (
    <button type={type} onClick={onClick} className={cls}>
      {content}
    </button>
  );
}

/** حاوية جذب مغناطيسي ناعمة مع المؤشر (تُقاس على الغلاف غير المحوّل) */
export function Magnet({
  children,
  padding = 140,
  strength = 10,
  className = '',
}: {
  children: React.ReactNode;
  padding?: number;
  strength?: number;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ok = window.matchMedia(
      '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    ).matches;
    if (!ok) return;
    const wrap = wrapRef.current;
    const inner = innerRef.current;
    if (!wrap || !inner) return;

    let active = false;
    let raf = 0;
    let mx = 0;
    let my = 0;

    const update = () => {
      raf = 0;
      const r = wrap.getBoundingClientRect();
      const dx = mx - (r.left + r.width / 2);
      const dy = my - (r.top + r.height / 2);
      const inside =
        Math.abs(dx) < r.width / 2 + padding && Math.abs(dy) < r.height / 2 + padding;
      if (inside) {
        if (!active) {
          active = true;
          inner.style.transition = 'transform 0.35s ease-out';
        }
        const tx = Math.max(-28, Math.min(28, dx / strength));
        const ty = Math.max(-18, Math.min(18, dy / (strength * 1.4)));
        inner.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
      } else if (active) {
        active = false;
        inner.style.transition = 'transform 0.65s ease-in-out';
        inner.style.transform = 'translate3d(0, 0, 0)';
      }
    };

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [padding, strength]);

  return (
    <div ref={wrapRef} className={className}>
      <div ref={innerRef} className="h-full w-full will-change-transform">
        {children}
      </div>
    </div>
  );
}

/** عدّاد رقمي يتصاعد عند الظهور */
export function CountUp({
  value,
  duration = 1400,
  immediate = false,
}: {
  value: string;
  duration?: number;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const target = parseInt(value.replace(/[^\d]/g, ''), 10);
  const [display, setDisplay] = useState(Number.isNaN(target) ? value : String(target));

  useEffect(() => {
    if (Number.isNaN(target)) return;
    if (!immediate && !inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(String(target));
      return;
    }
    const startVal = target > 1000 ? target - 25 : 0;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.max(0, Math.min(1, (now - t0) / duration));
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(String(Math.round(startVal + (target - startVal) * eased)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, immediate, target, duration]);

  return (
    <span ref={ref} className="num">
      {display}
    </span>
  );
}

/** كشف كلمة-بكلمة مرتبط بالتمرير (مناسب تماماً للغة العربية دون فصل الحروف المتصلة) */
export interface RevealSegment {
  text: string;
  accent?: boolean;
}

function ScrollWord({
  word,
  accent,
  progress,
  start,
  end,
}: {
  word: string;
  accent?: boolean;
  progress: MotionValue<number>;
  start: number;
  end: number;
}) {
  const opacity = useTransform(progress, [start, end], [0.16, 1]);
  return (
    <motion.span
      style={{ opacity }}
      className={accent ? 'text-safety' : 'text-fg'}
    >
      {word}
    </motion.span>
  );
}

export function ScrollWordReveal({
  segments,
  className = '',
}: {
  segments: RevealSegment[];
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.86', 'end 0.36'],
  });

  const words: { word: string; accent?: boolean }[] = [];
  for (const seg of segments) {
    for (const w of seg.text.trim().split(/\s+/)) {
      if (w) words.push({ word: w, accent: seg.accent });
    }
  }
  const n = Math.max(1, words.length);

  return (
    <p ref={ref} className={className}>
      {words.map((item, i) => {
        const start = i / n;
        const end = Math.min(1, start + 1.8 / n);
        return (
          <React.Fragment key={`${i}-${item.word}`}>
            <ScrollWord
              word={item.word}
              accent={item.accent}
              progress={scrollYProgress}
              start={start}
              end={end}
            />
            {i < words.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/*  أيقونات العلامات                                                    */
/* ------------------------------------------------------------------ */

type IconProps = React.SVGProps<SVGSVGElement>;

export const IconX = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export const IconLinkedin = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

export const IconGithub = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
  </svg>
);

export const IconWhatsApp = (p: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm5.82 14.01c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.83-.11-.42-.13-.97-.31-1.67-.61-2.94-1.27-4.86-4.23-5.01-4.43-.14-.2-1.2-1.59-1.2-3.04 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.83 2.03.9 2.18.07.15.12.32.02.52-.1.2-.15.32-.3.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.3.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.36 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.49.22.57.35.07.12.07.72-.17 1.4z" />
  </svg>
);
