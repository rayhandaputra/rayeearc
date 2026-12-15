import { useEffect } from 'react';
import { MailOpen, Sparkles } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { CoverVariant, InvitationCoverData } from '../types';
import {
  openInvitationExperience,
  resetInvitationRuntime,
  useInvitationRuntime,
} from './invitation-runtime';
import { RoyalCornerFlourish } from './royal-ornaments';

type CoverViewProps = {
  cover: InvitationCoverData;
  guestName: string;
  coupleNames?: string;
  variant?: CoverVariant;
};

export function CoverView({
  cover,
  guestName,
  coupleNames,
  variant = 'envelope',
}: CoverViewProps) {
  const { opened } = useInvitationRuntime();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    return () => {
      resetInvitationRuntime();
    };
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (!opened) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
    document.body.style.overflow = '';
    return undefined;
  }, [opened]);

  const handleOpen = () => {
    openInvitationExperience();
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (variant === 'royal') {
    return (
      <AnimatePresence>
        {!opened && (
          <motion.section
            key="invitation-cover-royal"
            aria-label="Sampul Undangan"
            initial={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: '-100%' }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 mx-auto flex w-full max-w-[430px] flex-col items-center justify-between overflow-hidden bg-[var(--inv-surface)] px-6 py-10 text-center text-[var(--inv-ink)] shadow-2xl"
          >
            <RoyalCornerFlourish position="top-left" />
            <RoyalCornerFlourish position="top-right" />
            <RoyalCornerFlourish position="bottom-left" />
            <RoyalCornerFlourish position="bottom-right" />

            <div className="relative z-10 pt-2">
              <p className="text-[11px] font-semibold tracking-[0.26em] uppercase text-[var(--inv-accent)]">
                The Wedding Of
              </p>
            </div>

            <div className="relative z-10 flex flex-col items-center space-y-5">
              <div className="h-44 w-44 overflow-hidden rounded-full border-4 border-[var(--inv-surface)] shadow-xl ring-2 ring-[var(--inv-accent)]/50 bg-[var(--inv-surface-muted)]">
                {cover.image ? (
                  <img
                    src={cover.image}
                    alt={coupleNames || cover.tagline}
                    width={360}
                    height={360}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-[var(--inv-font-display)] text-4xl text-[var(--inv-accent)]">
                    {coupleNames?.charAt(0) || 'W'}
                  </div>
                )}
              </div>

              {coupleNames && (
                <h1 className="font-[var(--inv-font-display)] text-4xl leading-tight text-[var(--inv-ink)]">
                  {coupleNames}
                </h1>
              )}

              <p className="max-w-xs text-xs text-[var(--inv-muted)]">{cover.tagline}</p>

              <div className="w-full max-w-xs rounded-[var(--inv-radius)] border border-[var(--inv-border)] bg-[var(--inv-bg)]/55 px-5 py-3.5 backdrop-blur-sm">
                <p className="text-[11px] tracking-wider uppercase text-[var(--inv-muted)]">
                  Kpd. Bpk/Ibu/Saudara/i
                </p>
                <p className="mt-1 text-base font-semibold text-[var(--inv-ink)]">{guestName}</p>
              </div>
            </div>

            <div className="relative z-10 w-full max-w-xs pb-2">
              <button
                type="button"
                onClick={handleOpen}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[var(--inv-accent)] px-6 py-3 text-sm font-semibold text-[var(--inv-on-accent)] shadow-lg transition-transform active:scale-95"
              >
                <MailOpen className="h-4 w-4" />
                Buka Undangan
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      {!opened && (
        <motion.section
          key="invitation-cover"
          aria-label="Sampul Undangan"
          initial={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: '-100%' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-40 mx-auto flex w-full max-w-[430px] flex-col justify-between overflow-hidden bg-[var(--inv-surface)] text-[var(--inv-ink)] shadow-2xl"
        >
          <div className="absolute inset-0">
            {cover.image ? (
              <img
                src={cover.image}
                alt={cover.tagline}
                width={860}
                height={1280}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-[var(--inv-accent-soft)]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--inv-surface)] via-[var(--inv-surface)]/55 to-transparent" />
          </div>

          <div className="relative z-10 flex items-center justify-center px-6 pt-10">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--inv-border)] bg-[var(--inv-surface)]/85 px-4 py-1.5 text-[11px] font-medium tracking-[0.18em] uppercase text-[var(--inv-muted)] backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-[var(--inv-accent)]" />
              Undangan Pernikahan
            </span>
          </div>

          <div className="relative z-10 space-y-6 px-6 pb-12 text-center">
            <div className="space-y-2">
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[var(--inv-accent)]">
                {cover.tagline}
              </p>
              {coupleNames && (
                <h1 className="font-[var(--inv-font-display)] text-4xl leading-tight font-semibold text-[var(--inv-ink)]">
                  {coupleNames}
                </h1>
              )}
            </div>

            <div
              className={`mx-auto max-w-xs border border-[var(--inv-border)] bg-[var(--inv-surface)]/90 px-5 py-4 backdrop-blur-md ${
                variant === 'envelope'
                  ? 'rounded-[var(--inv-radius)] shadow-sm'
                  : 'rounded-lg'
              }`}
            >
              <p className="text-[11px] tracking-wider uppercase text-[var(--inv-muted)]">
                Kepada Yth. Bapak/Ibu/Saudara/i
              </p>
              <p className="mt-1 text-base font-semibold text-[var(--inv-ink)]">{guestName}</p>
            </div>

            <button
              type="button"
              onClick={handleOpen}
              className="inline-flex min-h-[48px] w-full max-w-xs items-center justify-center gap-2 rounded-full bg-[var(--inv-accent)] px-6 py-3.5 text-sm font-semibold text-[var(--inv-on-accent)] shadow-lg transition-transform active:scale-95"
            >
              <MailOpen className="h-4 w-4" />
              Buka Undangan
            </button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
