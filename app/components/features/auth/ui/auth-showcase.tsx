import { Check, LayoutGrid, Lock } from 'lucide-react';
import type { AuthPortalShowcase } from '../types';

interface AuthShowcaseProps {
  showcase: AuthPortalShowcase;
}

export function AuthShowcase({ showcase }: AuthShowcaseProps) {
  return (
    <aside className="hidden lg:flex flex-col justify-between rounded-3xl bg-[var(--kn-panel-bg)] p-9 xl:p-11">
      {/* Top Badge & Headline */}
      <div>
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--kn-border)] bg-[var(--kn-card-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--kn-text)] shadow-2xs">
          <LayoutGrid className="h-3.5 w-3.5 text-[var(--kn-text-muted)]" />
          <span>{showcase.badge}</span>
        </span>

        <h2 className="mt-7 text-3xl font-extrabold leading-tight tracking-tight text-[var(--kn-text)] xl:text-[34px]">
          {showcase.headlinePrefix}{' '}
          <span className="inline-block rounded-lg bg-[var(--kn-gold-highlight)] px-2.5 py-0.5">
            {showcase.headlineHighlight}
          </span>
          {showcase.headlineSuffix}
        </h2>

        <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--kn-text-muted)]">
          {showcase.description}
        </p>
      </div>

      {/* Center Project Progress Card + Floating Notification */}
      <div className="relative mx-auto my-8 w-full max-w-sm">
        <div className="rounded-2xl border border-[var(--kn-border-soft)] bg-[var(--kn-card-bg)] p-6 shadow-md">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-[var(--kn-text-muted)]">
                {showcase.cardEyebrow}
              </p>
              <h3 className="mt-0.5 text-sm font-bold leading-snug text-[var(--kn-text)]">
                {showcase.cardTitle}
              </h3>
            </div>
            <span className="shrink-0 rounded-full bg-[var(--kn-amber-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--kn-amber-text)]">
              {showcase.cardStage}
            </span>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--kn-text-muted)]">
                {showcase.progressLabel}
              </span>
              <span className="font-bold tabular-nums text-[var(--kn-text)]">
                {showcase.progressPercent}%
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--kn-border-soft)]">
              <div
                className="h-full rounded-full bg-[var(--kn-ink)] transition-all"
                style={{ width: `${showcase.progressPercent}%` }}
              />
            </div>
          </div>

          <ul className="mt-5 space-y-3">
            {showcase.milestones.map((item) => (
              <li key={item.label} className="flex items-center gap-2.5 text-xs">
                {item.status === 'done' && (
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--kn-ink)] text-[var(--kn-on-dark)]">
                    <Check className="h-2.5 w-2.5 stroke-[3]" />
                  </span>
                )}
                {item.status === 'current' && (
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 border-[var(--kn-amber-ring)] bg-[var(--kn-amber-soft)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--kn-amber-ring)]" />
                  </span>
                )}
                {item.status === 'pending' && (
                  <span className="h-4 w-4 shrink-0 rounded-full border border-[var(--kn-border)] bg-[var(--kn-card-bg)]" />
                )}
                <span
                  className={
                    item.status === 'current'
                      ? 'font-semibold text-[var(--kn-text)]'
                      : item.status === 'done'
                        ? 'font-medium text-[var(--kn-text)]'
                        : 'text-[var(--kn-text-subtle)]'
                  }
                >
                  {item.label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Floating Toast */}
        <div className="mt-3 ml-auto flex w-fit items-center gap-2.5 rounded-xl border border-[var(--kn-border-soft)] bg-[var(--kn-card-bg)] px-3.5 py-2.5 shadow-lg sm:-mt-5 sm:-mr-6 relative z-10">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--kn-blue-soft)] text-[11px] font-bold text-[var(--kn-blue)]">
            {showcase.toastInitials}
          </span>
          <div>
            <p className="text-xs font-bold leading-tight text-[var(--kn-text)]">
              {showcase.toastTitle}
            </p>
            <p className="text-[11px] text-[var(--kn-text-muted)]">{showcase.toastMeta}</p>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="flex items-center justify-center gap-4 text-[11px] text-[var(--kn-text-muted)]">
        <span>{showcase.copyright}</span>
        <span className="inline-flex items-center gap-1">
          <Lock className="h-3 w-3" />
          {showcase.securityNote}
        </span>
      </div>
    </aside>
  );
}
