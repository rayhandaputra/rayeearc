import type { ReactNode } from "react";

export type BandTone = "base" | "surface" | "navy";

type BandProps = {
  id?: string;
  tone?: BandTone;
  compact?: boolean;
  children?: ReactNode;
};

const TONE_CLASS: Record<BandTone, string> = {
  base: "bg-[var(--pal-base)] text-[var(--pal-ink)]",
  surface: "bg-[var(--pal-surface)] text-[var(--pal-ink)]",
  navy: "bg-[var(--pal-ink)] text-[var(--pal-on-dark)]",
};

export function Band({ id, tone = "base", compact = false, children }: BandProps) {
  return (
    <section
      id={id}
      className={`${TONE_CLASS[tone]} ${compact ? "py-10 md:py-12" : "py-16 md:py-24"} transition-colors`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}