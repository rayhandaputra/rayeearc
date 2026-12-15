import type { AuthPortalShowcase } from '../types';
import { AuthOceanArt } from './auth-ocean-art';

interface AuthShowcaseProps {
  showcase: AuthPortalShowcase;
}

export function AuthShowcase({ showcase }: AuthShowcaseProps) {
  return (
    <aside className="relative hidden min-h-[calc(100vh-2rem)] flex-col justify-between overflow-hidden rounded-[24px] bg-[var(--kn-panel-bg)] p-10 text-[var(--kn-on-dark)] lg:flex xl:p-12">
      <AuthOceanArt filterId="kn-ocean-desktop" />

      {/* Top Brand Wordmark */}
      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/25 bg-white/10 backdrop-blur-xs"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-white" fill="none">
              <path
                d="M5 18L11.5 6L15 12.5L19 7.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="19" cy="17.5" r="1.75" fill="currentColor" />
            </svg>
          </span>
          <span className="text-base font-extrabold tracking-[0.16em] text-white">
            {showcase.brandName}
          </span>
        </div>
        <span className="text-xs font-medium tracking-wide text-white/75">
          {showcase.brandLabel}
        </span>
      </div>

      {/* Bottom Editorial Display Copy */}
      <div className="relative z-10 mt-auto max-w-md">
        <h2 className="text-balance text-[34px] font-extrabold leading-[1.08] tracking-[-0.025em] text-white xl:text-[42px]">
          {showcase.headlineLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h2>

        <p className="mt-4 max-w-[40ch] text-sm leading-relaxed text-[#d7ebee]">
          {showcase.description}
        </p>

        <p className="mt-4 text-xs font-semibold tracking-wide text-[#9fd7df]">
          {showcase.closingNote}
        </p>
      </div>
    </aside>
  );
}
