import { ArrowUp } from 'lucide-react';
import { footer, footerNav, profile } from '../data';
import { BrandMark, IconGithub, IconLinkedin, IconWhatsApp, IconX } from './ui';

export function Footer() {
  return (
    <footer className="relative z-40 border-t border-white/10 bg-black text-fg">
      <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-10 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <BrandMark className="h-9 w-9" />
              <div>
                <p className="font-display text-base font-bold">{profile.name}</p>
                <p className="mono text-right text-[11px] text-muted" dir="ltr">
                  {profile.nameEn}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">{profile.role}</p>
            <p className="mt-3 inline-flex items-center gap-2 text-xs text-fg/80">
              <span className="h-1.5 w-1.5 rounded-full bg-safety animate-dot" />
              {profile.statusFull}
            </p>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-muted/80">
              {footer.builtNote}
            </p>
          </div>

          <div className="lg:col-span-4">
            <h3 className="text-xs font-medium text-muted">أقسام الموقع</h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5">
              {footerNav.map((n) => (
                <li key={n.id}>
                  <a
                    href={`#${n.id}`}
                    className="text-sm text-fg/75 transition-colors hover:text-safety"
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-medium text-muted">تواصل مباشر</h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href={profile.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-fg/80 transition-colors hover:text-safety"
                >
                  <IconWhatsApp className="h-4 w-4 text-safety" />
                  واتساب
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${profile.email}`}
                  className="mono block truncate text-right text-xs text-fg/75 transition-colors hover:text-safety"
                  dir="ltr"
                >
                  {profile.email}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${profile.phone}`}
                  className="mono block text-right text-xs text-fg/75 transition-colors hover:text-safety"
                  dir="ltr"
                >
                  {profile.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-3 pt-2">
                {[
                  { href: profile.x, label: 'منصة X', Icon: IconX },
                  { href: profile.linkedin, label: 'لينكدإن', Icon: IconLinkedin },
                  { href: profile.github, label: 'GitHub', Icon: IconGithub },
                ].map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="grid h-9 w-9 place-items-center rounded-full border border-white/14 text-muted transition-colors hover:border-safety hover:text-safety"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </li>
            </ul>
          </div>
        </div>

        {/* جدول عنوان اللوحة الهندسي */}
        <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-3 lg:grid-cols-6">
          {footer.titleBlock.map((t) => (
            <div key={t.label} className="bg-obsidian-soft p-4">
              <dt className="text-[11px] text-muted">{t.label}</dt>
              <dd className="mt-1 text-xs font-semibold text-fg/90 sm:text-sm">{t.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-muted">
          <p>
            © {new Date().getFullYear()} {profile.name} — {footer.rights}
          </p>
          <p className="mono" dir="ltr">
            UPDATED {profile.updated}
          </p>
          <a
            href="#top"
            className="inline-flex items-center gap-2 rounded-full border border-white/14 px-4 py-2 text-fg/80 transition-colors hover:border-safety hover:text-safety"
          >
            العودة للأعلى
            <ArrowUp className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
