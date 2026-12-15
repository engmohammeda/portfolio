import { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { HERO_VIDEO_URL, images, profile } from '../data';
import { CountUp, Magnet, RollButton } from './ui';

/** الساعة الحية بتوقيت الرياض */
function useRiyadhTime() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Riyadh',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const update = () => setTime(fmt.format(new Date()));
    update();
    const id = setInterval(update, 30_000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const riyadh = useRiyadhTime();

  /* حلقة فيديو سلسة عبر rAF (تلاشي دخول وخروج بدون انتقال CSS على الفيديو) */
  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      video.removeAttribute('autoplay');
      video.pause();
      video.style.opacity = '0.5';
      return;
    }

    let raf = 0;
    let timer = 0;
    let fadingOut = false;
    const targetOpacity = 0.68;

    const fadeTo = (target: number, ms = 600) => {
      cancelAnimationFrame(raf);
      const from = parseFloat(video.style.opacity) || 0;
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / ms);
        video.style.opacity = String(from + (target - from) * p);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const startPlayback = () => {
      fadingOut = false;
      video.play().catch(() => {});
      fadeTo(targetOpacity, 750);
    };

    const onTimeUpdate = () => {
      if (!video.duration || Number.isNaN(video.duration)) return;
      const left = video.duration - video.currentTime;
      if (!fadingOut && left > 0 && left <= 0.65) {
        fadingOut = true;
        fadeTo(0, 600);
      }
    };

    const onEnded = () => {
      cancelAnimationFrame(raf);
      video.style.opacity = '0';
      timer = window.setTimeout(() => {
        video.currentTime = 0;
        startPlayback();
      }, 120);
    };

    video.loop = false;
    video.muted = true;
    video.playsInline = true;
    video.style.opacity = '0';
    video.addEventListener('loadeddata', startPlayback);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('ended', onEnded);
    if (video.readyState >= 2) startPlayback();

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.02 },
    );
    io.observe(section);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      video.removeEventListener('loadeddata', startPlayback);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('ended', onEnded);
    };
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="isolate relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-black"
    >
      {/* خطوط إرشادية معمارية خفيفة */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-full max-w-[1400px] -translate-x-1/2 border-x border-white/[0.06] lg:block"
      />

      {/* طبقة الخلفية: فيديو موجة نقطية ثلاثية الأبعاد (يشبه مسحاً نقطياً LiDAR) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <video
          ref={videoRef}
          src={HERO_VIDEO_URL}
          muted
          playsInline
          autoPlay
          preload="auto"
          className="h-full w-full object-cover object-center opacity-0 mix-blend-screen"
          style={{ filter: 'contrast(1.14) brightness(0.96)' }}
        />
        {/* تدرّج ناعم يدمج الحواف مع الأسود ويحمي النص السفلي */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 58% at 50% 42%, transparent 25%, rgba(0,0,0,0.72) 85%, #000000 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[58%]"
          style={{
            background:
              'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.68) 46%, rgba(0,0,0,0.96) 86%, #000000 100%)',
          }}
        />
      </div>

      {/* كلمة خلفية معمارية شفافة خلف الجهاز */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[14%] flex justify-center overflow-hidden select-none sm:top-[12%]"
      >
        <span
          className="mono text-[clamp(4.8rem,18vw,17rem)] leading-none font-medium tracking-[-0.04em] whitespace-nowrap text-white/[0.04]"
          dir="ltr"
        >
          SURVEY·25
        </span>
      </div>

      {/* تعتيم موضعي ناعم خلف عنق الجهاز يمنع شفافية الأجزاء الداكنة فوق نقاط الموجة */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[5rem] flex justify-center sm:top-[4rem] lg:top-[3.2rem]"
      >
        <div
          className="h-[42svh] w-[280px] sm:h-[48svh] sm:w-[340px] lg:h-[52svh] lg:w-[400px]"
          style={{
            background:
              'radial-gradient(ellipse 46% 52% at 50% 48%, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.72) 48%, rgba(0,0,0,0) 80%)',
          }}
        />
      </div>

      {/* العنصر المحوري: صورة استوديو ثلاثية الأبعاد لجهاز Total Station بجذب مغناطيسي */}
      <div className="hero-station-wrap pointer-events-none absolute inset-x-0 top-[3.8rem] flex justify-center mix-blend-lighten sm:top-[3rem] lg:top-[2.4rem]">
        <Magnet
          padding={180}
          strength={14}
          className="hero-station-magnet pointer-events-auto h-[44svh] max-h-[520px] min-h-[280px] w-[285px] sm:h-[50svh] sm:w-[355px] lg:h-[56svh] lg:w-[420px]"
        >
          <img
            src={images.heroStation}
            alt="جهاز توتال ستيشن مساحي احترافي"
            className="appear--settle h-full w-full object-contain object-top select-none"
            style={{
              WebkitMaskImage:
                'linear-gradient(180deg, #000 0%, #000 54%, rgba(0,0,0,0.28) 78%, transparent 96%)',
              maskImage:
                'linear-gradient(180deg, #000 0%, #000 54%, rgba(0,0,0,0.28) 78%, transparent 96%)',
            }}
            draggable={false}
          />
        </Magnet>
      </div>

      {/* فراغ علوي يترك المساحة العليا للجهاز */}
      <div className="hero-spacer h-[35svh] shrink-0 sm:h-[38svh] lg:h-[40svh]" aria-hidden="true" />

      {/* كتلة العنوان المرتكزة للأسفل */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-end px-5 pb-6 sm:px-8 lg:px-12 lg:pb-8">
        <div className="mx-auto flex w-full max-w-[820px] flex-col items-center text-center">
          {/* شارة التوفر */}
          <div
            className="liquid-glass liquid-glass--dark appear appear--pop inline-flex items-center gap-2.5 rounded-full py-1.5 ps-2 pe-4"
            style={{ '--d': '0.18s' } as React.CSSProperties}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-safety px-2.5 py-0.5 text-[11px] font-bold text-ink">
              <span className="h-1.5 w-1.5 rounded-full bg-ink animate-dot" />
              دفعة 2025
            </span>
            <span className="text-xs font-medium text-fg/85 sm:text-[13px]">
              {profile.status}
            </span>
          </div>

          {/* العنوان الرئيسي — سطران مقنّعان */}
          <h1
            className="hero-h1 mt-5 font-display text-[clamp(2.05rem,5vw,4.35rem)] leading-[1.2] font-bold text-fg"
            style={{ textShadow: '0 16px 40px rgba(0,0,0,0.65)' }}
          >
            <span className="headline-line">
              <span
                className="appear appear--mask block"
                style={{ '--d': '0.32s' } as React.CSSProperties}
              >
                {profile.headlineA}
              </span>
            </span>
            <span className="headline-line">
              <span
                className="appear appear--mask block"
                style={{ '--d': '0.48s' } as React.CSSProperties}
              >
                {profile.headlineB}{' '}
                <span className="text-safety">{profile.headlineBAccent}</span>
              </span>
            </span>
          </h1>

          {/* تمهيد قصير ومباشر */}
          <p
            className="hero-lede appear appear--soft mt-4 max-w-[35rem] text-[14.5px] leading-[1.85] text-fg/68 sm:text-[16px]"
            style={{ '--d': '0.68s' } as React.CSSProperties}
          >
            {profile.heroLede}
          </p>

          {/* زرّا الإجراء */}
          <div
            className="hero-actions appear appear--soft mt-6 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row lg:mt-7"
            style={{ '--d': '0.84s' } as React.CSSProperties}
          >
            <RollButton
              href="#offer"
              variant="safety"
              size="md"
              className="w-full sm:w-auto"
            >
              لنبدأ الاتفاق
            </RollButton>
            <a
              href="#world"
              className="liquid-glass liquid-glass--dark inline-flex h-12 w-full items-center justify-center rounded-full px-6 font-display text-[14px] font-medium text-fg transition-transform duration-300 hover:-translate-y-0.5 hover:text-safety sm:w-auto"
            >
              استكشف الموقع ثلاثي الأبعاد
            </a>
          </div>
        </div>

        {/* شريط الإثبات السفلي الهادئ */}
        <div
          className="hero-stats appear appear--soft mt-9 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-white/10 pt-5 lg:mt-11"
          style={{ '--d': '1.02s' } as React.CSSProperties}
        >
          <dl className="grid w-full grid-cols-2 gap-4 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-8 lg:gap-10">
            {profile.stats.map((s) => (
              <div key={s.label} className="flex items-baseline gap-2.5">
                <dd className="mono text-xl font-medium text-fg sm:text-2xl">
                  <CountUp value={s.value} immediate />
                </dd>
                <dt className="text-[11.5px] leading-tight text-muted sm:text-xs">
                  {s.label.split('—')[0].trim()}
                </dt>
              </div>
            ))}
          </dl>

          <div className="hidden items-center gap-5 md:flex">
            {riyadh && (
              <span className="mono text-[11px] tracking-[0.14em] text-muted" dir="ltr">
                {riyadh} · RIYADH
              </span>
            )}
            <a
              href="#world"
              aria-label="التمرير للأسفل"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-fg/75 transition-colors hover:border-safety hover:text-safety"
            >
              <ArrowDown className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
