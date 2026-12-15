import type { CoupleVariant, InvitationCoupleData, InvitationPerson } from '../types';
import { Reveal } from './reveal';
import { RoyalCornerFlourish, RoyalOrnamentDivider } from './royal-ornaments';

type CoupleViewProps = {
  couple: InvitationCoupleData;
  opening?: string;
  variant?: CoupleVariant;
};

function PersonCard({
  person,
  role,
  royal = false,
}: {
  person: InvitationPerson;
  role: string;
  royal?: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center space-y-3 rounded-[var(--inv-radius)] p-5 text-center ${
        royal
          ? 'bg-transparent'
          : 'border border-[var(--inv-border)] bg-[var(--inv-surface-muted)]'
      }`}
    >
      <div
        className={`aspect-square overflow-hidden rounded-full bg-[var(--inv-surface)] ${
          royal
            ? 'w-36 border-4 border-[var(--inv-surface)] shadow-lg ring-2 ring-[var(--inv-accent)]/40'
            : 'w-28 border-2 border-[var(--inv-accent)]/40'
        }`}
      >
        {person.photo ? (
          <img
            src={person.photo}
            alt={person.name}
            width={280}
            height={280}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-[var(--inv-font-display)] text-2xl font-semibold text-[var(--inv-accent)]">
            {person.nickname.charAt(0)}
          </div>
        )}
      </div>
      <div className="space-y-1">
        <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[var(--inv-accent)]">
          {role}
        </p>
        <h3
          className={`font-[var(--inv-font-display)] font-semibold text-[var(--inv-ink)] ${
            royal ? 'text-3xl leading-snug' : 'text-xl'
          }`}
        >
          {person.name}
        </h3>
        {person.parents && (
          <p className="text-xs leading-relaxed text-[var(--inv-muted)]">{person.parents}</p>
        )}
      </div>
    </div>
  );
}

export function CoupleView({ couple, opening, variant = 'stacked' }: CoupleViewProps) {
  const isRoyal = variant === 'royal';

  return (
    <section
      id="couple"
      className={`relative overflow-hidden border-t border-[var(--inv-border)] px-6 py-10 ${
        isRoyal ? 'inv-parchment-bg py-14' : ''
      }`}
    >
      {isRoyal && (
        <>
          <div className="pointer-events-none absolute inset-0 bg-[var(--inv-surface)]/45" />
          <RoyalCornerFlourish position="top-left" />
          <RoyalCornerFlourish position="top-right" />
          <RoyalCornerFlourish position="bottom-left" />
          <RoyalCornerFlourish position="bottom-right" />
        </>
      )}

      <div className="relative z-10 space-y-6">
        <Reveal variant="fade-up" className="space-y-2 text-center">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[var(--inv-accent)]">
            {isRoyal ? "Assalamu'alaikum Warahmatullaahi Wabarakaatuh" : 'Mempelai'}
          </p>
          <h2
            className={`font-[var(--inv-font-display)] font-semibold text-[var(--inv-ink)] ${
              isRoyal ? 'text-3xl' : 'text-2xl'
            }`}
          >
            {isRoyal ? `${couple.bride.nickname} & ${couple.groom.nickname}` : 'Dua Hati Satu Tujuan'}
          </h2>
          {isRoyal && <RoyalOrnamentDivider className="py-1" />}
          {opening && (
            <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--inv-muted)]">
              {opening}
            </p>
          )}
        </Reveal>

        <div className={variant === 'split' ? 'grid grid-cols-2 gap-3' : 'space-y-4'}>
          <Reveal variant="fade-up" delay={0.05}>
            <PersonCard person={couple.bride} role="Mempelai Wanita" royal={isRoyal} />
          </Reveal>
          {isRoyal && (
            <p className="text-center font-[var(--inv-font-display)] text-3xl text-[var(--inv-accent)]">
              &amp;
            </p>
          )}
          <Reveal variant="fade-up" delay={0.12}>
            <PersonCard person={couple.groom} role="Mempelai Pria" royal={isRoyal} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
