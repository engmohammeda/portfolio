import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { motion } from 'framer-motion';
import { ArrowUpLeft, Check, Copy, Download, Mail, Share2 } from 'lucide-react';
import {
  channels,
  contactSteps,
  contactSubjects,
  mailLink,
  profile,
  sections,
  waLink,
} from '../data';
import {
  IconGithub,
  IconLinkedin,
  IconWhatsApp,
  IconX,
  Reveal,
  RollButton,
  SectionHead,
} from './ui';

const CHANNEL_ICON = {
  whatsapp: IconWhatsApp,
  email: Mail,
  x: IconX,
  linkedin: IconLinkedin,
  github: IconGithub,
};

const inputCls =
  'mt-2 w-full rounded-2xl border border-white/14 bg-black/50 px-4 py-3.5 text-sm text-fg placeholder:text-muted/60 transition-colors focus:border-safety focus:outline-none';

export function Contact({ subject }: { subject: string }) {
  const [form, setForm] = useState({ name: '', contact: '', subject: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [method, setMethod] = useState<'wa' | 'mail'>('wa');
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [qr, setQr] = useState('');

  useEffect(() => {
    if (!subject) return;
    setForm((f) => ({ ...f, subject }));
    setSent(false);
  }, [subject]);

  useEffect(() => {
    QRCode.toString(profile.whatsapp, {
      type: 'svg',
      margin: 1,
      color: { dark: '#0a0a0b', light: '#FFD100' },
    })
      .then(setQr)
      .catch(() => {});
  }, []);

  const copy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        /* تجاهل */
      }
      ta.remove();
    }
    setCopied(id);
    window.setTimeout(() => setCopied((c) => (c === id ? null : c)), 2200);
  };

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${profile.name} — ${profile.roleShort}`, url });
        return;
      } catch {
        /* أُلغيت المشاركة */
      }
    }
    copy(url, 'share');
  };

  const vcard = () => {
    const vcf = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:البخيتي;محمد;;;',
      `FN:${profile.name}`,
      `TITLE:${profile.roleShort}`,
      `TEL;TYPE=CELL:${profile.phone}`,
      `EMAIL:${profile.email}`,
      'ADR;TYPE=WORK:;;المملكة العربية السعودية;;;;',
      `URL:${window.location.origin}${window.location.pathname}`,
      'END:VCARD',
    ].join('\r\n');
    const blob = new Blob([vcf], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mohammed-al-bakhity.vcf';
    a.click();
    URL.revokeObjectURL(url);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (form.name.trim().length < 2) err.name = 'أدخل اسمك (حرفان على الأقل)';
    const c = form.contact.trim();
    const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c);
    const okPhone = /^[+\d][\d\s-]{7,}$/.test(c);
    if (!okEmail && !okPhone) err.contact = 'أدخل بريداً إلكترونياً أو رقم جوال صحيح';
    if (!form.subject) err.subject = 'اختر نوع الطلب';
    if (form.message.trim().length < 10) err.message = 'اكتب تفاصيل أكثر (10 أحرف على الأقل)';
    setErrors(err);
    if (Object.keys(err).length) return;

    const body = `مرحباً محمد،\nالاسم: ${form.name}\nالتواصل: ${form.contact}\nنوع الطلب: ${form.subject}\n\n${form.message}`;
    if (method === 'wa') {
      window.open(waLink(body), '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = mailLink(`تواصل من الملف المهني — ${form.subject}`, body);
    }
    setSent(true);
  };

  return (
    <section
      id="contact"
      className="relative z-40 -mt-10 overflow-hidden rounded-t-[36px] bg-black pt-20 pb-24 text-fg sm:-mt-14 sm:rounded-t-[48px] sm:pt-28 sm:pb-32 lg:rounded-t-[60px] lg:pt-36"
    >
      {/* كلمة خلفية خافتة */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-10 flex justify-center overflow-hidden select-none"
      >
        <span
          className="mono text-[clamp(5rem,22vw,20rem)] leading-none font-medium tracking-[-0.04em] whitespace-nowrap text-white/[0.025]"
          dir="ltr"
        >
          STATION
        </span>
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-10">
        <SectionHead
          index="09"
          sub={sections.contact.sub}
          title={sections.contact.title}
          desc={sections.contact.desc}
        />

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* القنوات المباشرة ورمز QR */}
          <div className="min-w-0 lg:col-span-5">
            <Reveal className="space-y-3">
              {channels.map((c) => {
                const Icon = CHANNEL_ICON[c.id as keyof typeof CHANNEL_ICON];
                const external = c.href.startsWith('http');
                return (
                  <div
                    key={c.id}
                    className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-surface p-4 transition-colors hover:border-white/25"
                  >
                    <span
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${
                        c.id === 'whatsapp'
                          ? 'bg-safety text-ink'
                          : 'border border-white/14 text-fg/85 group-hover:border-safety group-hover:text-safety'
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted">{c.label}</p>
                      <a
                        href={c.href}
                        target={external ? '_blank' : undefined}
                        rel={external ? 'noreferrer' : undefined}
                        className="block truncate text-right text-sm font-medium text-fg transition-colors hover:text-safety"
                        dir="ltr"
                      >
                        {c.value}
                      </a>
                      <p className="mt-0.5 text-[11px] text-muted">{c.note}</p>
                    </div>
                    {c.id === 'email' && (
                      <button
                        type="button"
                        onClick={() => copy(c.value, c.id)}
                        aria-label="نسخ البريد"
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/14 text-fg/75 transition-colors hover:border-safety hover:text-safety"
                      >
                        {copied === c.id ? (
                          <Check className="h-4 w-4 text-safety" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                    )}
                    <a
                      href={c.href}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noreferrer' : undefined}
                      aria-label={`فتح ${c.label}`}
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:text-safety"
                    >
                      <ArrowUpLeft className="h-4 w-4" />
                    </a>
                  </div>
                );
              })}
            </Reveal>

            <Reveal
              delay={0.1}
              className="mt-4 rounded-[26px] border border-white/12 bg-surface p-5"
            >
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <div
                  className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-safety p-1.5 [&>svg]:h-full [&>svg]:w-full"
                  dangerouslySetInnerHTML={{ __html: qr }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold text-fg">امسح الرمز للتواصل</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    يفتح محادثة واتساب مباشرة على جوالك.
                  </p>
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={vcard}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/16 px-3.5 py-2 text-xs font-medium text-fg transition-colors hover:border-safety hover:text-safety"
                    >
                      <Download className="h-3.5 w-3.5" />
                      حفظ جهة الاتصال
                    </button>
                    <button
                      type="button"
                      onClick={share}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/16 px-3.5 py-2 text-xs font-medium text-fg transition-colors hover:border-safety hover:text-safety"
                    >
                      {copied === 'share' ? (
                        <Check className="h-3.5 w-3.5 text-safety" />
                      ) : (
                        <Share2 className="h-3.5 w-3.5" />
                      )}
                      {copied === 'share' ? 'تم النسخ' : 'شارك الملف'}
                    </button>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          {/* النموذج التفاعلي */}
          <div className="min-w-0 lg:col-span-7">
            <Reveal
              delay={0.08}
              className="rounded-[28px] border border-white/12 bg-surface p-6 sm:rounded-[36px] sm:p-8 lg:p-10"
            >
              {sent ? (
                <div className="py-10 text-center">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-safety text-ink">
                    <Check className="h-7 w-7" />
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-bold text-fg">رسالتك جاهزة</h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                    فتحنا {method === 'wa' ? 'واتساب' : 'البريد'} بنص رسالتك — أرسلها هناك لتصلني.{' '}
                    {profile.responseNote}.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setForm({ name: '', contact: '', subject: '', message: '' });
                    }}
                    className="mt-6 rounded-full border border-white/18 px-6 py-3 text-sm font-medium text-fg transition-colors hover:border-safety hover:text-safety"
                  >
                    إرسال رسالة أخرى
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} noValidate>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-display text-xl font-bold text-fg sm:text-2xl">
                      أرسل تفاصيل مباشرة
                    </h3>
                    <div
                      className="inline-flex rounded-full border border-white/14 bg-black/50 p-1"
                      role="group"
                      aria-label="طريقة الإرسال"
                    >
                      {(
                        [
                          { id: 'wa', label: 'واتساب' },
                          { id: 'mail', label: 'البريد' },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          aria-pressed={method === m.id}
                          onClick={() => setMethod(m.id)}
                          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                            method === m.id ? 'bg-safety text-ink' : 'text-muted hover:text-fg'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* شرائح اختيار نوع الطلب */}
                  <div className="mt-6">
                    <span className="text-xs font-medium text-fg/80">نوع الطلب *</span>
                    <div
                      className="mt-2.5 flex flex-wrap gap-2"
                      role="radiogroup"
                      aria-label="نوع الطلب"
                    >
                      {contactSubjects.map((s) => {
                        const selected = form.subject === s;
                        return (
                          <motion.button
                            key={s}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => {
                              setForm({ ...form, subject: s });
                              setErrors((prev) => ({ ...prev, subject: '' }));
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                              selected
                                ? 'bg-safety font-semibold text-ink'
                                : 'border border-white/14 bg-black/35 text-fg/78 hover:border-white/35 hover:text-fg'
                            }`}
                          >
                            {selected && <Check className="h-3.5 w-3.5" />}
                            {s}
                          </motion.button>
                        );
                      })}
                    </div>
                    {errors.subject && (
                      <span className="mt-2 block text-xs text-danger">{errors.subject}</span>
                    )}
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-xs font-medium text-fg/80">الاسم *</span>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="اسمك أو اسم الشركة"
                        className={inputCls}
                        aria-invalid={!!errors.name}
                      />
                      {errors.name && (
                        <span className="mt-1.5 block text-xs text-danger">{errors.name}</span>
                      )}
                    </label>
                    <label className="block">
                      <span className="text-xs font-medium text-fg/80">البريد أو الجوال *</span>
                      <input
                        type="text"
                        value={form.contact}
                        onChange={(e) => setForm({ ...form, contact: e.target.value })}
                        placeholder="name@company.com / 05XXXXXXXX"
                        className={inputCls}
                        dir="ltr"
                        aria-invalid={!!errors.contact}
                      />
                      {errors.contact && (
                        <span className="mt-1.5 block text-xs text-danger">{errors.contact}</span>
                      )}
                    </label>
                  </div>

                  <label className="mt-4 block">
                    <span className="text-xs font-medium text-fg/80">التفاصيل *</span>
                    <textarea
                      rows={5}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="موقع المشروع أو تفاصيل الوظيفة، النطاق المطلوب، والمخرجات المتوقعة…"
                      className={`${inputCls} resize-y`}
                      aria-invalid={!!errors.message}
                    />
                    {errors.message && (
                      <span className="mt-1.5 block text-xs text-danger">{errors.message}</span>
                    )}
                  </label>

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <RollButton type="submit" variant="safety" size="lg" className="w-full sm:w-auto">
                      {method === 'wa' ? 'إرسال عبر واتساب' : 'إرسال عبر البريد'}
                    </RollButton>
                    <p className="text-[11px] leading-relaxed text-muted sm:max-w-[240px]">
                      لا تُخزَّن بياناتك في الموقع — تُفتح رسالتك جاهزة في{' '}
                      {method === 'wa' ? 'واتساب' : 'البريد'} لترسلها بنفسك.
                    </p>
                  </div>
                </form>
              )}
            </Reveal>

            <Reveal delay={0.14} className="mt-6">
              <p className="text-xs font-medium text-muted">ما يحدث بعد التواصل</p>
              <ol className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {contactSteps.map((s, i) => (
                  <li
                    key={s.title}
                    className="rounded-2xl border border-white/10 bg-surface/70 p-4"
                  >
                    <span className="mono text-[11px] text-safety" dir="ltr">
                      0{i + 1}
                    </span>
                    <h4 className="mt-2 font-display text-sm font-semibold text-fg">{s.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{s.desc}</p>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
