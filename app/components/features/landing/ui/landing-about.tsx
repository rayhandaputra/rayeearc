import { ArrowRight } from 'lucide-react';
import type { LandingAboutContent } from '../types';

interface LandingAboutProps {
  about: LandingAboutContent;
}

export function LandingAbout({ about }: LandingAboutProps) {
  return (
    <section id="tentang-kami" className="bg-[var(--landing-bg)] py-8 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[var(--landing-border)] bg-[var(--landing-surface-soft)] px-6 py-8 sm:px-10 sm:py-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left Column: Real Printer Card Asset */}
            <div className="flex items-center justify-center lg:col-span-5">
              <img
                src={about.image}
                alt={about.title}
                className="w-full max-w-[360px] object-contain drop-shadow-md"
                loading="lazy"
              />
            </div>

            {/* Right Column: Copy + CTA */}
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold text-[var(--landing-text-muted)]">
                {about.eyebrow}
              </p>
              <h2 className="mt-1.5 text-2xl font-extrabold leading-snug text-[var(--landing-navy)] sm:text-[26px]">
                {about.title}
              </h2>

              <p className="mt-3 text-xs leading-relaxed text-[var(--landing-text-muted)] sm:text-sm">
                {about.description}
              </p>

              <div className="mt-6">
                <a
                  href={about.ctaHref}
                  className="inline-flex items-center gap-2 rounded-lg bg-[var(--landing-navy)] px-4 py-2 text-xs font-semibold text-[var(--landing-on-navy)] shadow-sm hover:bg-[var(--landing-navy-hover)] transition-colors"
                >
                  <span>{about.ctaText}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
