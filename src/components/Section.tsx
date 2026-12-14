import type { ReactNode } from "react";
import { cn } from "../utils/cn";
import { Reveal } from "../hooks";

export function SectionHead({
  code,
  sub,
  title,
  desc,
  className,
  light,
}: {
  code: string;
  sub: string;
  title: string;
  desc?: string;
  className?: string;
  light?: boolean;
}) {
  return (
    <div className={cn("relative mb-12 md:mb-16", className)}>
      <Reveal from="start">
        <div className="flex items-center gap-4">
          <span className="font-mono text-xs md:text-sm tracking-[0.3em] text-safety">{code}</span>
          <span className="h-px flex-1 max-w-40 bg-gradient-to-l from-safety/60 to-transparent" />
          <span className="hidden sm:block font-mono text-[11px] tracking-[0.35em] text-fog/80 uppercase">{sub}</span>
        </div>
      </Reveal>
      <div className="mt-5 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
        <Reveal delay={90}>
          <h2
            className={cn(
              "font-display font-extrabold leading-[1.15] text-3xl md:text-4xl xl:text-[2.9rem]",
              light ? "text-ink" : "text-paper"
            )}
          >
            {title}
          </h2>
        </Reveal>
        {desc && (
          <Reveal delay={180} className="lg:max-w-md">
            <p className={cn("text-[15px] leading-relaxed", light ? "text-ink/70" : "text-fog")}>{desc}</p>
          </Reveal>
        )}
      </div>
    </div>
  );
}

export function SectionShell({
  id,
  children,
  className,
  container = true,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  container?: boolean;
}) {
  return (
    <section id={id} className={cn("relative py-20 md:py-28", className)}>
      {container ? <div className="mx-auto w-full max-w-7xl px-5 md:px-8">{children}</div> : children}
    </section>
  );
}
