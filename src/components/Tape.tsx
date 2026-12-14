import { tapeItems } from "../data";

export default function Tape({ reverse = false }: { reverse?: boolean }) {
  const row = (key: string, hidden = false) => (
    <div
      key={key}
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center"
    >
      {tapeItems.map((item, i) => (
        <span key={`${key}-${i}`} className="flex items-center">
          <span className="px-6 md:px-8 py-3 font-mono text-[13px] md:text-sm tracking-widest text-fog whitespace-nowrap uppercase">
            {item}
          </span>
          <svg viewBox="0 0 10 10" className="size-2 text-safety shrink-0" fill="currentColor" aria-hidden>
            <path d="M5 0 10 5 5 10 0 5Z" />
          </svg>
        </span>
      ))}
    </div>
  );

  return (
    <div className="relative select-none overflow-hidden border-y border-line bg-coal/80">
      <div className="hazard-solid h-1.5 w-full opacity-90" />
      <div
        className="marquee-hover relative overflow-hidden"
        style={{
          maskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
          WebkitMaskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
        }}
      >
        <div dir="ltr" className={`marquee-track flex w-max ${reverse ? "reverse" : ""}`}>
          {row("a")}
          {row("b", true)}
        </div>
      </div>
      <div className="hazard-solid h-1.5 w-full opacity-90" />
    </div>
  );
}
