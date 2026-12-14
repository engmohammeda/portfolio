import { useEffect, useState } from "react";
import { cn } from "../utils/cn";
import { useScrollProgress } from "../hooks";
import { profile } from "../data";
import { IconClose, IconMenu, IconStation } from "./Icons";

const links = [
  { href: "#offer", label: "فترة المرافقة" },
  { href: "#tracks", label: "المسارات" },
  { href: "#projects", label: "النماذج" },
  { href: "#journey", label: "خط السير" },
  { href: "#services", label: "الخدمات" },
  { href: "#contact", label: "تواصل" },
];

export default function Nav() {
  const { progress, scrolled } = useScrollProgress();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const ids = links.map((l) => l.href.slice(1));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(`#${e.target.id}`);
        }
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <a
        href="#main"
        className="fixed top-3 right-3 z-[70] -translate-y-24 bg-safety px-4 py-2 font-bold text-ink transition-transform focus:translate-y-0 clip-plate-sm"
      >
        تخطي إلى المحتوى
      </a>

      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[60] transition-all duration-500",
          scrolled ? "bg-ink/85 backdrop-blur-md border-b border-line shadow-[0_10px_40px_-18px_rgba(0,0,0,0.9)]" : "bg-transparent"
        )}
      >
        <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between px-5 md:px-8">
          {/* brand */}
          <a href="#top" className="group flex items-center gap-3" aria-label="محمد البخيتي — الصفحة الرئيسية">
            <span className="grid size-11 place-items-center bg-safety text-ink clip-plate-sm transition-transform duration-500 group-hover:rotate-[15deg]">
              <IconStation className="size-6" />
            </span>
            <span className="leading-none">
              <span className="block font-display text-[15px] font-extrabold text-paper">محمد البخيتي</span>
              <span className="mt-1 block font-mono text-[9.5px] tracking-[0.28em] text-safety uppercase">
                Land · Road Surveyor
              </span>
            </span>
          </a>

          {/* desktop links */}
          <nav className="hidden items-center gap-7 lg:flex" aria-label="أقسام الموقع">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className={cn(
                  "nav-link text-[13.5px] font-medium text-fog transition-colors hover:text-paper",
                  active === l.href && "active text-paper"
                )}
              >
                {l.label}
              </a>
            ))}
          </nav>

          {/* actions */}
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 border border-line bg-coal/70 px-3 py-1.5 md:flex clip-plate-sm">
              <span className="pulse-dot size-2 rounded-full bg-safety" />
              <span className="text-[11.5px] font-semibold text-paper">{profile.status.split("—")[0].trim()}</span>
            </span>
            <a
              href="#contact"
              className="btn-sweep hidden bg-safety px-5 py-2.5 text-[13px] font-bold text-ink clip-plate-sm transition-colors hover:bg-amber sm:block"
            >
              {profile.availability.split("·")[1]?.trim() ?? "بدء فوري"}
            </a>
            <button
              onClick={() => setOpen(true)}
              className="grid size-11 place-items-center border border-line text-paper lg:hidden"
              aria-label="فتح القائمة"
            >
              <IconMenu className="size-5" />
            </button>
          </div>
        </div>

        {/* scroll progress — measuring tape */}
        <div className="absolute inset-x-0 bottom-[-3px] h-[3px] bg-steel/40">
          <div
            className="h-full bg-safety transition-[width] duration-150 ease-out"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </header>

      {/* mobile menu */}
      <div
        className={cn(
          "fixed inset-0 z-[80] flex flex-col bg-ink/97 backdrop-blur-xl transition-all duration-400 lg:hidden",
          open ? "visible opacity-100" : "invisible opacity-0"
        )}
        role="dialog"
        aria-modal="true"
        aria-label="القائمة"
      >
        <div className="flex h-[72px] items-center justify-between px-5">
          <span className="flex items-center gap-3">
            <span className="grid size-10 place-items-center bg-safety text-ink clip-plate-sm">
              <IconStation className="size-5.5" />
            </span>
            <span className="font-display font-extrabold text-paper">محمد البخيتي</span>
          </span>
          <button
            onClick={() => setOpen(false)}
            className="grid size-11 place-items-center border border-line text-paper"
            aria-label="إغلاق القائمة"
          >
            <IconClose className="size-5" />
          </button>
        </div>
        <div className="hazard-solid h-2 w-full" />
        <nav className="flex flex-1 flex-col justify-center gap-1 px-8" aria-label="أقسام الموقع — الجوال">
          {links.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={cn(
                "group flex items-center justify-between border-b border-line/60 py-4 transition-all duration-500",
                open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
              )}
              style={{ transitionDelay: `${open ? 80 + i * 55 : 0}ms` }}
            >
              <span className="font-display text-2xl font-bold text-paper transition-colors group-hover:text-safety">
                {l.label}
              </span>
              <span className="font-mono text-xs text-safety/70">0{i + 1}</span>
            </a>
          ))}
        </nav>
        <div className="px-8 pb-10">
          <a
            href="#contact"
            onClick={() => setOpen(false)}
            className="block bg-safety py-4 text-center font-display text-lg font-bold text-ink clip-plate"
          >
            جاهز للعمل فوراً — لنبدأ الاتفاق
          </a>
          <p className="mt-4 text-center font-mono text-[10px] tracking-[0.3em] text-fog/70 uppercase">
            KSA · Class of 2025 · STA 0+000 → 0+300
          </p>
        </div>
      </div>
    </>
  );
}
