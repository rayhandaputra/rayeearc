import type { HeroVariant, InvitationCoupleData } from '../types';
import { Reveal } from './reveal';
import { RoyalOrnamentDivider, RoyalWaveBottom } from './royal-ornaments';

type HeroViewProps = {
  couple: InvitationCoupleData;
  date?: string;
  tagline?: string;
  quote?: string;
  coverImage?: string;
  variant?: HeroVariant;
};

function formatHeroDate(raw?: string) {
  if (!raw) return '';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}

export function HeroView({
  couple,
  date,
  tagline,
  quote,
  coverImage,
  variant = 'classic',
}: HeroViewProps) {
  const formattedDate = formatHeroDate(date);

  if (variant === 'royal') {
    return (
      <section id="hero" className="relative bg-[var(--inv-surface)] text-center">
        <div className="relative min-h-[430px] overflow-hidden bg-[var(--inv-surface-muted)]">
          {coverImage && (
            <img
              src={coverImage}
              alt={`${couple.bride.nickname} & ${couple.groom.nickname}`}
              width={720}
              height={900}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/30" />

          <Reveal
            variant="fade-up"
            className="relative z-10 flex min-h-[430px] flex-col items-center justify-end px-6 pt-16 pb-14 text-[var(--inv-on-accent)]"
          >
            <p className="text-xs font-medium tracking-[0.24em] uppercase opacity-90">
              {tagline || 'The Wedding Of'}
            </p>
            <h2 className="mt-2 font-[var(--inv-font-display)] text-5xl leading-tight">
              {couple.bride.nickname} &amp; {couple.groom.nickname}
            </h2>
            {formattedDate && (
              <p className="mt-3 text-sm font-medium tracking-wide opacity-90">
                {formattedDate}
              </p>
            )}
          </Reveal>

          <div className="absolute right-0 bottom-0 left-0 z-10">
            <RoyalWaveBottom />
          </div>
        </div>

        {quote && (
          <Reveal variant="fade-up" className="space-y-4 px-6 pt-5 pb-8">
            <RoyalOrnamentDivider />
            <blockquote className="mx-auto max-w-sm rounded-[var(--inv-radius)] border border-[var(--inv-border)] bg-[var(--inv-surface-muted)]/60 px-5 py-5 text-xs leading-relaxed text-[var(--inv-muted)]">
              <p className="italic">&ldquo;{quote}&rdquo;</p>
              <footer className="mt-2.5 text-[11px] font-semibold tracking-wider uppercase text-[var(--inv-accent)]">
                QS. Ar-Rum : 21
              </footer>
            </blockquote>
          </Reveal>
        )}
      </section>
    );
  }

  return (
    <section
      id="hero"
      className="relative px-6 pt-12 pb-10 text-center"
    >
      <Reveal variant="fade-up" className="space-y-5">
        <p className="text-[11px] font-medium tracking-[0.25em] uppercase text-[var(--inv-accent)]">
          {tagline || 'Save The Date'}
        </p>

        <h2 className="font-[var(--inv-font-display)] text-4xl leading-tight font-semibold text-[var(--inv-ink)]">
          {couple.bride.nickname}
          <span className="mx-2.5 font-normal text-[var(--inv-accent)]">&amp;</span>
          {couple.groom.nickname}
        </h2>

        {formattedDate && (
          <p className="text-sm font-medium text-[var(--inv-muted)]">{formattedDate}</p>
        )}

        {coverImage && (
          <div
            className={`mx-auto mt-4 overflow-hidden border border-[var(--inv-border)] bg-[var(--inv-surface-muted)] ${
              variant === 'classic'
                ? 'aspect-[4/5] max-w-[290px] rounded-t-full rounded-b-[var(--inv-radius)]'
                : 'aspect-[4/3] w-full rounded-[var(--inv-radius)]'
            }`}
          >
            <img
              src={coverImage}
              alt={`${couple.bride.nickname} & ${couple.groom.nickname}`}
              width={640}
              height={800}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        )}

        {quote && (
          <blockquote className="mx-auto max-w-sm border-t border-[var(--inv-border)] pt-5 text-xs leading-relaxed italic text-[var(--inv-muted)]">
            &ldquo;{quote}&rdquo;
          </blockquote>
        )}
      </Reveal>
    </section>
  );
}
