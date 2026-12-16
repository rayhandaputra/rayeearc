import type { ReactNode } from "react";

type LandingShellProps = {
  header?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
};

export function LandingShell({ header, footer, children }: LandingShellProps) {
  return (
    <div className="landing-v2 min-h-screen flex flex-col bg-[var(--pal-base)] text-[var(--pal-ink)]">
      {header}
      <main className="flex-1">{children}</main>
      {footer}
    </div>
  );
}