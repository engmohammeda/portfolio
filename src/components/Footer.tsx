import { profile } from "../data";
import { IconGitHub, IconLinkedIn, IconStation, IconUp, IconWhatsapp, IconX } from "./Icons";

const siteLinks = [
  { href: "#offer", label: "فترة المرافقة" },
  { href: "#tracks", label: "المسارات الأربعة" },
  { href: "#projects", label: "نماذج الأعمال" },
  { href: "#instruments", label: "عدة الميدان" },
  { href: "#journey", label: "خط السير" },
  { href: "#services", label: "الخدمات" },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-line bg-coal">
      <div className="hazard-solid h-3 w-full" aria-hidden />
      <div className="mx-auto w-full max-w-7xl px-5 py-14 md:px-8 md:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          {/* brand */}
          <div className="md:col-span-5">
            <a href="#top" className="group inline-flex items-center gap-3">
              <span className="grid size-12 place-items-center bg-safety text-ink clip-plate-sm transition-transform duration-500 group-hover:rotate-[15deg]">
                <IconStation className="size-6.5" />
              </span>
              <span>
                <span className="block font-display text-lg font-extrabold text-paper">{profile.name}</span>
                <span className="mt-1 block font-mono text-[9.5px] tracking-[0.28em] text-safety uppercase">
                  Land · Road Surveyor — KSA
                </span>
              </span>
            </a>
            <p className="mt-5 max-w-sm text-[13px] leading-[1.95] text-fog">{profile.role}</p>
            <div className="mt-5 flex items-center gap-2.5 border border-line bg-steel/40 px-3.5 py-2.5 clip-plate-sm w-fit">
              <span className="pulse-dot size-2 rounded-full bg-safety" />
              <span className="text-[12px] font-semibold text-paper">{profile.status}</span>
            </div>
          </div>

          {/* links */}
          <div className="md:col-span-3">
            <h3 className="font-mono text-[10.5px] font-bold tracking-[0.3em] text-safety uppercase">أقسام الموقع</h3>
            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-1">
              {siteLinks.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="group inline-flex items-center gap-2 text-[13px] text-fog transition-colors hover:text-safety">
                    <span className="h-px w-3 bg-safety/50 transition-all duration-300 group-hover:w-5 group-hover:bg-safety" aria-hidden />
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* contact */}
          <div className="md:col-span-4">
            <h3 className="font-mono text-[10.5px] font-bold tracking-[0.3em] text-safety uppercase">تواصل مباشر</h3>
            <ul className="mt-5 space-y-3 text-[13px]">
              <li>
                <a href={`mailto:${profile.email}`} className="text-fog transition-colors hover:text-safety" dir="ltr">
                  {profile.email}
                </a>
              </li>
              <li>
                <a href={`tel:${profile.phone}`} className="font-mono text-fog transition-colors hover:text-safety" dir="ltr">
                  {profile.phone}
                </a>
              </li>
              <li className="text-fog/80">{profile.location} · {profile.availability}</li>
            </ul>
            <div className="mt-5 flex gap-2.5">
              {[
                { href: profile.whatsapp, Icon: IconWhatsapp, label: "واتساب" },
                { href: profile.x_url, Icon: IconX, label: "حساب X" },
                { href: profile.linkedin_url, Icon: IconLinkedIn, label: "لينكدإن" },
                { href: profile.github_url, Icon: IconGitHub, label: "جيت هب" },
              ].map(({ href, Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="grid size-10 place-items-center border border-line text-fog clip-plate-sm transition-all duration-300 hover:-translate-y-1 hover:border-safety hover:bg-safety hover:text-ink"
                >
                  <Icon className="size-4.5" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-5 border-t border-line pt-7 md:flex-row">
          <p className="text-[12px] text-fog/80">© 2026 {profile.name} — جميع الحقوق محفوظة</p>
          <p className="font-mono text-[9.5px] tracking-[0.3em] text-fog/60 uppercase">
            Surveyed with care · ST 0+000 → ST 0+300
          </p>
          <a
            href="#top"
            aria-label="العودة للأعلى"
            className="group grid size-11 place-items-center bg-safety text-ink clip-plate-sm transition-all duration-300 hover:-translate-y-1.5 hover:bg-amber"
          >
            <IconUp className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
