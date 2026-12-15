import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { nav, profile } from '../data';
import { BrandMark, EASE_EXPO, RollButton } from './ui';

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 32, mass: 0.2 });

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.isIntersecting) setActive(en.target.id);
        }
      },
      { rootMargin: '-38% 0px -52% 0px' },
    );
    for (const n of nav) {
      const el = document.getElementById(n.id);
      if (el) io.observe(el);
    }
    const onScrollTop = () => {
      if (window.scrollY < 420) setActive('');
    };
    window.addEventListener('scroll', onScrollTop, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScrollTop);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  return (
    <>
      {/* شريط التقدم الرفيع في أعلى الشاشة */}
      <motion.div
        style={{ scaleX }}
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-right bg-safety"
      />

      <header className="pointer-events-none fixed inset-x-0 top-4 z-50 sm:top-5">
        <div className="mx-auto grid max-w-[1400px] grid-cols-[1fr_auto] items-center gap-3 px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr] lg:px-10">
          {/* الهوية */}
          <a
            href="#top"
            onClick={() => setOpen(false)}
            className="liquid-glass liquid-glass--dark appear appear--down pointer-events-auto inline-flex items-center gap-2.5 justify-self-start rounded-full py-1.5 ps-2.5 pe-4 text-fg transition-transform duration-300 hover:scale-[1.02]"
            style={{ '--d': '0.06s' } as React.CSSProperties}
          >
            <BrandMark className="h-6 w-6 shrink-0" />
            <span className="font-display text-[13.5px] font-semibold whitespace-nowrap">
              {profile.nameShort}
            </span>
          </a>

          {/* الكبسولة الوسطى (سطح المكتب) */}
          <nav
            aria-label="التنقل الرئيسي"
            className="liquid-glass liquid-glass--dark appear appear--down pointer-events-auto hidden items-center gap-1 justify-self-center rounded-full p-1.5 lg:flex"
            style={{ '--d': '0.14s' } as React.CSSProperties}
          >
            {nav.map((n) => {
              const isActive = active === n.id;
              return (
                <a
                  key={n.id}
                  href={`#${n.id}`}
                  className={`relative rounded-full px-4 py-2 text-[13.5px] font-medium whitespace-nowrap transition-colors duration-200 ${
                    isActive ? 'text-fg' : 'text-fg/65 hover:text-fg'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill-active"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-white/12"
                    />
                  )}
                  <span className="relative z-10">{n.label}</span>
                </a>
              );
            })}
          </nav>

          {/* زر الإجراء + زر القائمة للجوال */}
          <div
            className="appear appear--down pointer-events-auto flex items-center gap-2 justify-self-end"
            style={{ '--d': '0.22s' } as React.CSSProperties}
          >
            <div className="hidden lg:block">
              <RollButton href="#offer" variant="safety" size="sm">
                لنبدأ الاتفاق
              </RollButton>
            </div>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={open}
              aria-controls="mobile-nav"
              className="liquid-glass liquid-glass--dark grid h-11 w-11 place-items-center rounded-full text-fg lg:hidden"
            >
              <span className="relative h-3 w-[18px]" aria-hidden="true">
                <span
                  className={`absolute left-0 h-[1.6px] w-full rounded-full bg-fg transition-transform duration-300 ${
                    open ? 'top-[5px] rotate-45' : 'top-0'
                  }`}
                />
                <span
                  className={`absolute top-[5px] left-0 h-[1.6px] w-full rounded-full bg-fg transition-opacity duration-200 ${
                    open ? 'opacity-0' : 'opacity-100'
                  }`}
                />
                <span
                  className={`absolute left-0 h-[1.6px] w-full rounded-full bg-fg transition-transform duration-300 ${
                    open ? 'top-[5px] -rotate-45' : 'bottom-0'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* قائمة الجوال بملء الشاشة */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            key="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-black/90 px-6 pt-28 pb-10 backdrop-blur-2xl lg:hidden"
          >
            <nav aria-label="قائمة الجوال" className="divide-y divide-white/10">
              {nav.map((n, i) => (
                <motion.a
                  key={n.id}
                  href={`#${n.id}`}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 + i * 0.06, duration: 0.45, ease: EASE_EXPO }}
                  className="flex items-center justify-between py-5"
                >
                  <span className="font-display text-2xl font-semibold text-fg">{n.label}</span>
                  <span className="mono text-xs text-safety" dir="ltr">
                    0{i + 1}
                  </span>
                </motion.a>
              ))}
              <motion.a
                href="#contact"
                onClick={() => setOpen(false)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.45, ease: EASE_EXPO }}
                className="flex items-center justify-between py-5"
              >
                <span className="font-display text-2xl font-semibold text-fg">التواصل</span>
                <span className="mono text-xs text-safety" dir="ltr">
                  05
                </span>
              </motion.a>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.34, duration: 0.45, ease: EASE_EXPO }}
              className="space-y-3"
            >
              <RollButton
                href="#offer"
                onClick={() => setOpen(false)}
                variant="safety"
                size="lg"
                className="w-full"
              >
                لنبدأ الاتفاق
              </RollButton>
              <a
                href={profile.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="liquid-glass flex w-full items-center justify-center rounded-full py-3.5 text-sm font-medium text-fg"
              >
                تواصل واتساب مباشر
              </a>
              <p className="pt-2 text-center text-xs text-muted">{profile.statusFull}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
