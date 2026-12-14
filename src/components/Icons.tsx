type P = { className?: string; strokeWidth?: number };

const base = (className?: string) => className ?? "size-5";

/** total-station on tripod — the site mark */
export function IconStation({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <rect x="8.4" y="5.2" width="7.2" height="4.6" />
      <path d="M8.4 7.5H4.6M15.6 7.5h3.8M6.4 7.5v0" />
      <circle cx="12" cy="7.5" r="1.2" />
      <path d="M10.6 9.8 7 21M13.4 9.8 17 21M12 10.2V15" />
      <path d="M8.2 17.4h7.6" />
    </svg>
  );
}

/** crosshair / benchmark */
export function IconBenchmark({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <circle cx="12" cy="12" r="6.2" />
      <path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** road with centerline */
export function IconRoad({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <path d="M8.6 3 4.5 21M15.4 3l4.1 18" />
      <path d="M12 4v3M12 10.5v3M12 17v3" strokeDasharray="0" />
    </svg>
  );
}

/** BOQ / quantity bars */
export function IconQuantities({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <rect x="3.5" y="3.5" width="17" height="17" />
      <path d="M3.5 8h17M8 8v12.5" />
      <path d="M11 12h6M11 15.5h4M11 19h5" />
    </svg>
  );
}

/** CAD layers / ruler */
export function IconCad({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <path d="M12 3 21 8l-9 5-9-5 9-5Z" />
      <path d="m4.6 12.5 7.4 4.1 7.4-4.1" />
      <path d="m4.6 16.5 7.4 4.1 7.4-4.1" />
    </svg>
  );
}

/** file with source code mark */
export function IconFile({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <path d="M6 3h8l4 4v14H6V3Z" />
      <path d="M14 3v4h4" />
      <path d="m10 12-2 2.5 2 2.5M14 12l2 2.5-2 2.5" />
    </svg>
  );
}

/** report / clipboard */
export function IconReport({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <rect x="5" y="4.5" width="14" height="16.5" />
      <path d="M9 4.5V3h6v1.5" />
      <path d="M8.5 9.5h7M8.5 13h7M8.5 16.5h4.5" />
    </svg>
  );
}

export function IconCalendar({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <rect x="3.5" y="5" width="17" height="16" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
      <path d="m9 14.5 2 2 4-4" />
    </svg>
  );
}

export function IconContract({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <path d="M6 3h12v18H6V3Z" />
      <path d="M9 7.5h6M9 11h6M9 14.5h3" />
      <path d="m12.8 17.6 1.6 1.6 3-3.4" />
    </svg>
  );
}

export function IconClock({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3.5 2" />
    </svg>
  );
}

export function IconDecision({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <path d="M12 3v6M12 9 6.5 15M12 9l5.5 6" />
      <rect x="3.5" y="15" width="6" height="6" />
      <rect x="14.5" y="15" width="6" height="6" />
    </svg>
  );
}

export function IconDignity({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <path d="M12 3.5 4.5 7v5c0 4.6 3.2 7.6 7.5 8.5 4.3-.9 7.5-3.9 7.5-8.5V7L12 3.5Z" />
      <path d="m8.8 11.8 2.2 2.2 4.2-4.5" />
    </svg>
  );
}

/** safety helmet */
export function IconHelmet({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <path d="M4 15a8 8 0 0 1 5-7.4V12M20 15a8 8 0 0 0-5-7.4V12" />
      <path d="M9 6.2A8 8 0 0 1 15 6.2V12H9V6.2Z" />
      <path d="M2.8 15h18.4v2.5H2.8V15Z" />
    </svg>
  );
}

export function IconWhatsapp({ className, strokeWidth = 1.7 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5Z" />
      <path d="M9 8.8c0 3 3.2 6.2 6.2 6.2l.8-1.6-2-1.2-1 .8c-1-.5-1.9-1.4-2.4-2.4l.8-1-1.2-2L9 8.8Z" strokeWidth={1.4} />
    </svg>
  );
}

export function IconMail({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <rect x="3" y="5.5" width="18" height="13" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

export function IconPhone({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <path d="M5 4h4l1.5 4.5-2.3 1.7a12 12 0 0 0 5.6 5.6l1.7-2.3L20 15v4a1.5 1.5 0 0 1-1.6 1.5C10.5 20 4 13.5 3.5 5.6A1.5 1.5 0 0 1 5 4Z" />
    </svg>
  );
}

export function IconCopy({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <rect x="8.5" y="8.5" width="12" height="12" />
      <path d="M15.5 8.5v-5h-12v12h5" />
    </svg>
  );
}

export function IconCheck({ className, strokeWidth = 2.2 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <path d="m4.5 12.5 5 5L19.5 6.5" />
    </svg>
  );
}

export function IconArrow({ className, strokeWidth = 2 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}

export function IconUp({ className, strokeWidth = 2 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </svg>
  );
}

export function IconPlus({ className, strokeWidth = 2 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function IconX({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={base(className)}>
      <path d="M17.7 3H21l-7.2 8.3L22.3 21h-6.6l-5.2-6.2L4.6 21H1.3l7.7-8.9L1.7 3h6.8l4.7 5.7L17.7 3Zm-1.2 16h1.8L7 4.9H5L16.5 19Z" />
    </svg>
  );
}

export function IconLinkedIn({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={base(className)}>
      <path d="M4.98 3.5A2.5 2.5 0 1 1 0 3.5a2.5 2.5 0 0 1 4.98 0ZM.4 8.4h4.6V24H.4V8.4Zm7.6 0h4.4v2.1h.1c.6-1.2 2.1-2.4 4.4-2.4 4.7 0 5.6 3.1 5.6 7.1V24h-4.6v-7.6c0-1.8 0-4.1-2.5-4.1s-2.9 2-2.9 4V24H8V8.4Z" transform="translate(2 0) scale(0.92)" />
    </svg>
  );
}

export function IconGitHub({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={base(className)}>
      <path d="M12 1.5A10.5 10.5 0 0 0 8.7 22c.5.1.7-.2.7-.5v-1.9c-2.9.6-3.5-1.2-3.5-1.2-.5-1.2-1.2-1.5-1.2-1.5-1-.6 0-.6 0-.6 1 .1 1.6 1.1 1.6 1.1.9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.7-1.4-2.3-.3-4.8-1.2-4.8-5.2 0-1.1.4-2 1.1-2.8-.1-.2-.5-1.3.1-2.7 0 0 .9-.3 2.9 1.1a10 10 0 0 1 5.2 0c2-1.4 2.9-1.1 2.9-1.1.6 1.4.2 2.5.1 2.7.7.8 1.1 1.7 1.1 2.8 0 4-2.5 4.9-4.8 5.2.4.3.7 1 .7 1.9v2.8c0 .3.2.6.7.5A10.5 10.5 0 0 0 12 1.5Z" />
    </svg>
  );
}

export function IconMenu({ className, strokeWidth = 2 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <path d="M3.5 6.5h17M3.5 12h11M3.5 17.5h17" />
    </svg>
  );
}

export function IconClose({ className, strokeWidth = 2 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <path d="m5 5 14 14M19 5 5 19" />
    </svg>
  );
}

export function IconCompass({ className, strokeWidth = 1.8 }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" className={base(className)}>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
    </svg>
  );
}

export const trackIcon = {
  survey: IconBenchmark,
  roads: IconRoad,
  quantities: IconQuantities,
  cad: IconCad,
} as const;

export const offerIcon = {
  calendar: IconCalendar,
  contract: IconContract,
  clock: IconClock,
  report: IconReport,
  decision: IconDecision,
  dignity: IconDignity,
} as const;

export const principleIcon = {
  benchmark: IconBenchmark,
  file: IconFile,
  report: IconReport,
} as const;
