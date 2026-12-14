import { ArrowRight } from 'lucide-react';
import type { LandingHeroSlide } from '../types';

interface LandingHeroProps {
  slides: LandingHeroSlide[];
}

export function LandingHero({ slides }: LandingHeroProps) {
  const active = slides[0];
  if (!active) return null;

  return (
    <section id="beranda" className="bg-[var(--landing-bg)] pt-5 pb-6 sm:pt-7 sm:pb-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div
          className="relative overflow-hidden rounded-3xl border border-[var(--landing-border)] px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12 shadow-sm"
          style={{
            background:
              'linear-gradient(125deg, var(--landing-hero-start) 0%, var(--landing-hero-mid) 52%, var(--landing-gold-soft) 100%)',
          }}
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left Column: Real Product Assets + Penawaran Spesial Sticker */}
            <div className="relative mx-auto flex w-full max-w-md items-center justify-center lg:col-span-6">
              {/* Sticker "Penawaran Spesial" */}
              <div className="absolute right-2 top-3 z-20 -rotate-6 rounded-2xl border-2 border-[var(--landing-card-bg)] bg-[var(--landing-card-bg)]/95 px-3.5 py-2 text-center shadow-lg shadow-[var(--landing-shadow)] sm:right-6">
                <span className="block text-sm font-black leading-none text-[var(--landing-blue)]">
                  {active.stickerTop}
                </span>
                <span className="mt-0.5 inline-block rounded-md bg-[var(--landing-gold-highlight)] px-2 py-0.5 text-xs font-extrabold text-[var(--landing-navy)]">
                  {active.stickerBottom}
                </span>
              </div>

              {/* Layered Real PNG Assets */}
              <div className="relative flex w-full items-end justify-center pt-2">
                <img
                  src={active.lanyardImage}
                  alt="ID Card dengan Lanyard Kinau"
                  className="relative z-10 w-[72%] max-w-[300px] object-contain drop-shadow-xl"
                />
                <img
                  src={active.cardImage}
                  alt="Kartu RFID & NFC Kinau"
                  className="-ml-14 mb-4 w-[46%] max-w-[190px] object-contain drop-shadow-lg"
                />
              </div>
            </div>

            {/* Right Column: Copy + Dual CTAs */}
            <div className="text-left lg:col-span-6">
              <p className="text-[11px] font-bold tracking-[0.2em] text-[var(--landing-text-muted)] uppercase">
                {active.eyebrow}
              </p>

              <h1 className="mt-1.5 text-4xl font-black tracking-tight text-[var(--landing-navy)] sm:text-5xl">
                {active.title}
              </h1>

              <div className="mt-2.5 inline-block rounded-lg bg-[var(--landing-gold-highlight)] px-3.5 py-1.5">
                <span className="text-xl font-extrabold text-[var(--landing-navy)] sm:text-2xl">
                  {active.highlightSubtitle}
                </span>
              </div>

              <p className="mt-3 text-sm text-[var(--landing-text-muted)] sm:text-base">
                {active.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={active.primaryCtaHref}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--landing-navy)] px-5 py-2.5 text-xs font-bold text-[var(--landing-on-navy)] shadow-md shadow-[var(--landing-shadow)] hover:bg-[var(--landing-navy-hover)] transition-colors"
                >
                  <span>{active.primaryCtaText}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>

                <a
                  href={active.secondaryCtaHref}
                  className="inline-flex items-center justify-center rounded-full bg-[var(--landing-gold)] px-5 py-2.5 text-xs font-bold text-[var(--landing-navy)] shadow-sm hover:opacity-95 transition-opacity"
                >
                  {active.secondaryCtaText}
                </a>
              </div>

              <p className="mt-4 text-[10px] font-semibold tracking-[0.14em] text-[var(--landing-text-muted)] uppercase">
                {active.microCaption}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
