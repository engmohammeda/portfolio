import { useState, type FormEvent } from "react";
import { contactSteps, contactSubjects, profile, sections } from "../data";
import { Reveal, useCopy } from "../hooks";
import { SectionHead, SectionShell } from "./Section";
import { IconCheck, IconCopy, IconGitHub, IconLinkedIn, IconMail, IconPhone, IconWhatsapp, IconX } from "./Icons";

type Status = "idle" | "ready" | "sent";
type Errors = Partial<Record<"name" | "contact" | "message", string>>;
type Form = { name: string; contact: string; subject: string; message: string };

const EMPTY: Form = { name: "", contact: "", subject: contactSubjects[0], message: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9\s-]{9,15}$/;

const VCARD = [
  "BEGIN:VCARD",
  "VERSION:3.0",
  "N:Ali;Mohammed;Al-Bakhity;;",
  "FN:Mohammed Al-Bakhity Ali",
  "TITLE:Land & Road Surveyor",
  "TEL;TYPE=CELL,VOICE:+966566743293",
  "EMAIL;TYPE=INTERNET,WORK:Mohammedalbkhyty@gmail.com",
  "URL:https://wa.me/966566743293",
  "ADR;TYPE=WORK:;;;Saudi Arabia;;;;",
  "NOTE:Land Surveying · Roads · Quantities · CAD",
  "END:VCARD",
].join("\r\n");

const compose = (f: Form) =>
  `مرحباً محمد، أرغب بالتواصل بخصوص «${f.subject}»\n\nالاسم: ${f.name}\nللتواصل: ${f.contact}\n\n${f.message}`;

const waLink = (text: string) => `${profile.whatsapp}?text=${encodeURIComponent(text)}`;
const mailLink = (f: Form, text: string) =>
  `mailto:${profile.email}?subject=${encodeURIComponent(`${f.subject} — ${f.name}`)}&body=${encodeURIComponent(text)}`;

function CopyChip({ value, label }: { value: string; label: string }) {
  const { copied, copy } = useCopy();
  return (
    <button
      type="button"
      onClick={() => copy(value)}
      className="inline-flex items-center gap-1.5 border border-line bg-coal px-2.5 py-1.5 font-mono text-[11px] text-fog transition-all hover:border-safety/60 hover:text-safety clip-plate-sm"
      aria-label={`نسخ ${label}`}
    >
      {copied ? <IconCheck className="size-3 text-safety" /> : <IconCopy className="size-3" />}
      {copied ? "تم النسخ" : "نسخ"}
    </button>
  );
}

export default function Contact() {
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [saved, setSaved] = useState(false);
  const { copied, copy } = useCopy();

  const validate = () => {
    const e: Errors = {};
    if (form.name.trim().length < 2) e.name = "أدخل اسمك (حرفان على الأقل)";
    const c = form.contact.trim();
    if (!EMAIL_RE.test(c) && !PHONE_RE.test(c)) e.contact = "أدخل بريداً إلكترونياً أو رقم جوال صحيح";
    if (form.message.trim().length < 10) e.message = "اكتب تفاصيل أكثر (10 أحرف على الأقل)";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    if (validate()) setStatus("ready");
  };

  const send = (channel: "wa" | "mail") => {
    try {
      const key = "mab-portfolio-outbox";
      const prev = JSON.parse(localStorage.getItem(key) ?? "[]");
      localStorage.setItem(key, JSON.stringify([...prev, { ...form, channel, at: new Date().toISOString() }]));
    } catch {
      /* storage unavailable */
    }
    setStatus("sent");
  };

  const reset = () => {
    setForm(EMPTY);
    setErrors({});
    setStatus("idle");
  };

  const text = compose(form);
  const isJob = form.subject === "فرصة وظيفية";

  const saveVCard = () => {
    const a = document.createElement("a");
    if (typeof URL.createObjectURL === "function") {
      const url = URL.createObjectURL(new Blob([VCARD], { type: "text/vcard;charset=utf-8" }));
      a.href = url;
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    } else {
      a.href = `data:text/vcard;charset=utf-8,${encodeURIComponent(VCARD)}`;
    }
    a.download = "Mohammed-Al-Bakhity.vcf";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setSaved(true);
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, text: `${profile.name} — مساح مساحة وطرق`, url });
        return;
      }
    } catch {
      return; // user dismissed the share sheet
    }
    copy(url);
  };

  return (
    <SectionShell id="contact" className="relative overflow-hidden">
      <div className="absolute inset-0 blueprint-grid opacity-50" aria-hidden />
      <div className="absolute -left-32 top-1/3 size-[420px] rounded-full bg-safety/[0.05] blur-[120px]" aria-hidden />

      <div className="relative">
        <SectionHead code="SEC·08" sub={sections.contact.sub} title={sections.contact.title} desc={sections.contact.desc} />

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* ---------------------------------------------------- direct channels */}
          <div className="lg:col-span-5">
            <Reveal>
              <a
                href={profile.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="btn-sweep group relative block overflow-hidden bg-safety p-6 text-ink clip-plate transition-colors hover:bg-amber md:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-13 place-items-center border-2 border-ink/25 clip-plate-sm">
                    <IconWhatsapp className="size-7" />
                  </span>
                  <span className="font-mono text-[10px] font-bold tracking-[0.25em] uppercase opacity-70" dir="ltr">
                    Fastest · 24h
                  </span>
                </div>
                <div className="mt-5 font-display text-xl font-extrabold">واتساب — الرد الأسرع</div>
                <div className="mt-1 font-mono text-sm font-semibold tracking-wider" dir="ltr">
                  +966 56 674 3293
                </div>
                <span className="mt-4 inline-block border-b-2 border-ink/40 pb-0.5 text-[13px] font-bold transition-all group-hover:border-ink">
                  ابدأ المحادثة الآن ←
                </span>
              </a>
            </Reveal>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <Reveal delay={80}>
                <button
                  type="button"
                  onClick={saveVCard}
                  className="flex w-full items-center justify-center gap-2 border border-line bg-steel/60 px-4 py-3.5 text-[13px] font-bold text-paper transition-all hover:border-safety hover:text-safety clip-plate-sm"
                >
                  {saved ? <IconCheck className="size-4 text-safety" /> : <IconCopy className="size-4" />}
                  {saved ? "تم حفظ جهة الاتصال" : "حفظ جهة الاتصال"}
                </button>
              </Reveal>
              <Reveal delay={140}>
                <button
                  type="button"
                  onClick={share}
                  className="flex w-full items-center justify-center gap-2 border border-line bg-steel/60 px-4 py-3.5 text-[13px] font-bold text-paper transition-all hover:border-safety hover:text-safety clip-plate-sm"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" className="size-4">
                    <path d="M12 15V4M8 8l4-4 4 4M5 13v7h14v-7" />
                  </svg>
                  {copied ? "تم نسخ رابط الملف" : "شارك الملف"}
                </button>
              </Reveal>
            </div>

            <div className="mt-3 space-y-3">
              <Reveal delay={100}>
                <div className="flex items-center justify-between gap-3 border border-line bg-steel/40 p-4 transition-colors hover:border-safety/40 clip-plate-sm">
                  <a href={`mailto:${profile.email}`} className="flex min-w-0 items-center gap-3.5">
                    <span className="grid size-10 shrink-0 place-items-center bg-plate text-safety clip-plate-sm">
                      <IconMail className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11px] font-semibold text-fog">البريد الإلكتروني</span>
                      <span className="block truncate font-mono text-[12px] text-paper" dir="ltr">
                        {profile.email}
                      </span>
                    </span>
                  </a>
                  <CopyChip value={profile.email} label="البريد" />
                </div>
              </Reveal>
              <Reveal delay={160}>
                <div className="flex items-center justify-between gap-3 border border-line bg-steel/40 p-4 transition-colors hover:border-safety/40 clip-plate-sm">
                  <a href={`tel:${profile.phone}`} className="flex min-w-0 items-center gap-3.5">
                    <span className="grid size-10 shrink-0 place-items-center bg-plate text-safety clip-plate-sm">
                      <IconPhone className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11px] font-semibold text-fog">جوال — للتوظيف والعقود</span>
                      <span className="block font-mono text-[12px] text-paper" dir="ltr">
                        {profile.phone}
                      </span>
                    </span>
                  </a>
                  <CopyChip value={profile.phone} label="الجوال" />
                </div>
              </Reveal>
            </div>

            <Reveal delay={220}>
              <div className="mt-3 grid grid-cols-3 gap-3">
                {[
                  { href: profile.x_url, label: "حساب X — للتواصل السريع", Icon: IconX },
                  { href: profile.linkedin_url, label: "الملف المهني LinkedIn", Icon: IconLinkedIn },
                  { href: profile.github_url, label: "الملفات التقنية GitHub", Icon: IconGitHub },
                ].map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    title={label}
                    className="grid place-items-center border border-line bg-steel/40 py-4 text-fog transition-all duration-300 hover:-translate-y-1 hover:border-safety hover:bg-safety hover:text-ink clip-plate-sm"
                  >
                    <Icon className="size-5" />
                  </a>
                ))}
              </div>
            </Reveal>

            <Reveal delay={280}>
              <div className="mt-5 border border-line bg-coal/70 p-5 clip-plate-sm">
                <span className="font-mono text-[10px] font-bold tracking-[0.3em] text-safety uppercase">ما يحدث بعد التواصل</span>
                <ol className="mt-4 space-y-4">
                  {contactSteps.map((s, i) => (
                    <li key={s.title} className="flex items-start gap-3.5">
                      <span className="grid size-7 shrink-0 place-items-center bg-safety font-mono text-[11px] font-bold text-ink clip-plate-sm">
                        {i + 1}
                      </span>
                      <div>
                        <div className="text-[13px] font-bold text-paper">{s.title}</div>
                        <div className="mt-0.5 text-[12px] leading-relaxed text-fog">{s.desc}</div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </Reveal>
          </div>

          {/* ------------------------------------------------------------- form */}
          <div className="lg:col-span-7">
            <Reveal from="end" delay={120}>
              <div className="relative border border-line bg-coal/85 clip-plate backdrop-blur-sm">
                <div className="hazard-solid h-2.5 w-full" aria-hidden />
                <div className="flex items-center justify-between border-b border-line px-6 py-4 md:px-8">
                  <h3 className="font-display text-lg font-extrabold text-paper">أرسل تفاصيل الموقع أو الوظيفة</h3>
                  <span className="hidden font-mono text-[10px] tracking-[0.3em] text-fog uppercase sm:block" dir="ltr">
                    Direct · No Middleman
                  </span>
                </div>

                {status === "sent" ? (
                  <div className="panel-swap flex flex-col items-center px-6 py-14 text-center md:px-8">
                    <span className="grid size-16 place-items-center bg-safety text-ink clip-plate">
                      <IconCheck className="size-8" />
                    </span>
                    <h4 className="mt-6 font-display text-xl font-extrabold text-paper">تم فتح قناة الإرسال</h4>
                    <p className="mt-3 max-w-md text-[14px] leading-[1.95] text-fog">
                      اكتمل الإرسال من نافذة واتساب أو برنامج البريد الذي فُتح. أرد عادةً خلال 24 ساعة — وغالباً أسرع.
                    </p>
                    <div className="mt-7 flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={reset}
                        className="border border-line bg-steel px-5 py-3 text-[13px] font-bold text-paper transition-colors hover:border-safety hover:text-safety clip-plate-sm"
                      >
                        إرسال رسالة أخرى
                      </button>
                      <a href={profile.linkedin_url} target="_blank" rel="noreferrer" className="bg-safety px-5 py-3 text-[13px] font-bold text-ink transition-colors hover:bg-amber clip-plate-sm">
                        أو تابعني على LinkedIn
                      </a>
                    </div>
                  </div>
                ) : status === "ready" ? (
                  <div className="panel-swap p-6 md:p-8">
                    <div className="flex items-start gap-4 border border-safety/40 bg-safety/[0.08] p-5 clip-plate-sm">
                      <span className="grid size-10 shrink-0 place-items-center bg-safety text-ink clip-plate-sm">
                        <IconCheck className="size-5" />
                      </span>
                      <div>
                        <h4 className="font-display text-lg font-extrabold text-paper">{isJob ? "لنبدأ الاتفاق" : "رسالتك جاهزة"}</h4>
                        <p className="mt-1 text-[13px] leading-relaxed text-fog">
                          راجع النص ثم اختر قناة الإرسال — تُفتح قناة التطبيق برسالة معبأة مسبقاً.
                        </p>
                      </div>
                    </div>
                    <pre className="mt-5 whitespace-pre-wrap border border-line bg-coal p-5 font-body text-[13px] leading-[1.9] text-paper/90 clip-plate-sm" dir="rtl">
                      {text}
                    </pre>
                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                      <a
                        href={waLink(text)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => send("wa")}
                        className="flex flex-1 items-center justify-center gap-2.5 bg-safety px-6 py-4 text-[14px] font-bold text-ink transition-colors hover:bg-amber clip-plate-sm"
                      >
                        <IconWhatsapp className="size-5" />
                        إرسال عبر واتساب — الأسرع
                      </a>
                      <a
                        href={mailLink(form, text)}
                        onClick={() => send("mail")}
                        className="flex flex-1 items-center justify-center gap-2.5 border border-line bg-steel px-6 py-4 text-[14px] font-bold text-paper transition-colors hover:border-safety hover:text-safety clip-plate-sm"
                      >
                        <IconMail className="size-5" />
                        إرسال عبر البريد
                      </a>
                      <button
                        type="button"
                        onClick={() => setStatus("idle")}
                        className="px-4 py-4 text-[13px] font-semibold text-fog transition-colors hover:text-paper"
                      >
                        تعديل
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={onSubmit} noValidate className="grid gap-5 p-6 md:grid-cols-2 md:p-8">
                    <div>
                      <label htmlFor="f-name" className="mb-2 block font-mono text-[10.5px] font-bold tracking-[0.2em] text-safety uppercase">
                        الاسم — Name
                      </label>
                      <input
                        id="f-name"
                        className="field clip-plate-sm"
                        placeholder="اسمك أو اسم الشركة"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                      />
                      {errors.name && <p className="mt-1.5 text-[12px] font-semibold text-danger">{errors.name}</p>}
                    </div>
                    <div>
                      <label htmlFor="f-contact" className="mb-2 block font-mono text-[10.5px] font-bold tracking-[0.2em] text-safety uppercase">
                        البريد أو الجوال
                      </label>
                      <input
                        id="f-contact"
                        className="field clip-plate-sm"
                        placeholder="email@company.sa أو 05xxxxxxxx"
                        dir="ltr"
                        value={form.contact}
                        onChange={(e) => setForm({ ...form, contact: e.target.value })}
                      />
                      {errors.contact && <p className="mt-1.5 text-[12px] font-semibold text-danger">{errors.contact}</p>}
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="f-subject" className="mb-2 block font-mono text-[10.5px] font-bold tracking-[0.2em] text-safety uppercase">
                        نوع الطلب
                      </label>
                      <select
                        id="f-subject"
                        className="field clip-plate-sm"
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      >
                        {contactSubjects.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="f-message" className="mb-2 block font-mono text-[10.5px] font-bold tracking-[0.2em] text-safety uppercase">
                        التفاصيل
                      </label>
                      <textarea
                        id="f-message"
                        rows={5}
                        className="field resize-y clip-plate-sm"
                        placeholder="موقع المشروع أو تفاصيل الوظيفة، النطاق المطلوب، والمخرجات المتوقعة"
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                      />
                      {errors.message && <p className="mt-1.5 text-[12px] font-semibold text-danger">{errors.message}</p>}
                    </div>
                    <div className="flex flex-col gap-4 md:col-span-2 md:flex-row md:items-center md:justify-between">
                      <p className="text-[12px] leading-relaxed text-fog/80">
                        لا تُرسل بياناتك إلا عبر القناة التي تختارها — واتساب أو بريدك الإلكتروني مباشرة.
                      </p>
                      <button
                        type="submit"
                        className="btn-sweep shrink-0 bg-safety px-8 py-4 font-display text-[15px] font-extrabold text-ink clip-plate transition-colors hover:bg-amber"
                      >
                        تجهيز الرسالة
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </Reveal>

            <Reveal delay={220}>
              <p className="mt-5 flex items-center gap-2.5 text-[12px] text-fog/80">
                <span className="pulse-dot size-2 rounded-full bg-safety" />
                {profile.response_note}
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
