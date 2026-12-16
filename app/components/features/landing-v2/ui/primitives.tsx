import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "outline";

const BTN_BASE =
  "inline-flex items-center justify-center gap-2 rounded-[var(--lv2-radius-pill)] px-6 py-3 text-sm font-bold transition-colors disabled:opacity-50 disabled:pointer-events-none";

const BTN_VARIANT: Record<Variant, string> = {
  primary: "bg-[var(--pal-ink)] text-[var(--pal-on-dark)] hover:opacity-90",
  secondary: "bg-[var(--pal-accent)] text-[var(--pal-ink)] hover:bg-[var(--pal-accent-hover)]",
  outline:
    "border border-[var(--pal-border)] bg-transparent text-[var(--pal-ink)] hover:bg-[var(--pal-surface)]",
};

type ButtonOwn = { variant?: Variant; children?: ReactNode };

/** Tombol pill: utama navy, sekunder mentega, atau outline. */
export function LButton({
  variant = "primary",
  className = "",
  ...rest
}: ButtonOwn & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={`${BTN_BASE} ${BTN_VARIANT[variant]} ${className}`} {...rest} />;
}

/** Varian link dari tombol yang sama. */
export function LButtonLink({
  variant = "primary",
  className = "",
  ...rest
}: ButtonOwn & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={`${BTN_BASE} ${BTN_VARIANT[variant]} ${className}`} {...rest} />;
}

export function Chip({ children, tone = "soft" }: { children: ReactNode; tone?: "soft" | "accent" }) {
  const t =
    tone === "accent"
      ? "bg-[var(--pal-accent)] text-[var(--pal-ink)]"
      : "bg-[var(--pal-brand-soft)] text-[var(--pal-brand)]";
  return (
    <span className={`inline-block rounded-[var(--lv2-radius-pill)] px-3 py-1 text-xs font-bold ${t}`}>
      {children}
    </span>
  );
}

/** Container maks 1200px dengan padding vertikal 96-120px. */
export function SectionContainer({
  id,
  children,
  className = "",
}: {
  id?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`py-[var(--lv2-section-y)] ${className}`}>
      <div className="mx-auto w-full max-w-[var(--lv2-container)] px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}

/** Kartu radius 28px. */
export function Card({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-[var(--lv2-radius-card)] border border-[var(--pal-border)] bg-[var(--pal-surface-elevated)] p-6 ${className}`}
    >
      {children}
    </div>
  );
}

/** Logo KINAU: "light" = full-color (latar terang), "dark" = krem (latar gelap). */
export function Logo({ variant = "light" }: { variant?: "light" | "dark" }) {
  const dark = variant === "dark";
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl text-lg font-black ${
          dark ? "bg-[var(--pal-accent)] text-[var(--pal-ink)]" : "bg-[var(--pal-brand)] text-white"
        }`}
      >
        K
        <span
          className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-tl-md ${
            dark ? "bg-[var(--pal-on-dark)]" : "bg-[var(--pal-accent)]"
          }`}
        />
      </span>
      <span
        className={`text-xl font-extrabold tracking-tight ${
          dark ? "text-[var(--pal-on-dark)]" : "text-[var(--pal-brand)]"
        }`}
      >
        KINAU
      </span>
    </span>
  );
}
