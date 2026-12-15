import { useState } from 'react';
import { Calendar, Clock, MapPin } from 'lucide-react';
import type { EventVariant, InvitationEventItem } from '../types';
import { Reveal } from './reveal';
import { RoyalOrnamentDivider, RoyalWaveBottom, RoyalWaveTop } from './royal-ornaments';

type EventViewProps = {
  events: InvitationEventItem[];
  variant?: EventVariant;
};

function formatEventDate(raw: string) {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}

export function EventView({ events, variant = 'cards' }: EventViewProps) {
  const [openMapIndex, setOpenMapIndex] = useState<number | null>(null);
  const isRoyal = variant === 'royal';

  return (
    <section
      id="event"
      className={`relative border-t border-[var(--inv-border)] ${
        isRoyal ? 'inv-parchment-bg' : 'px-6 py-10'
      }`}
    >
      {isRoyal && <div className="pointer-events-none absolute inset-0 bg-[var(--inv-surface)]/35" />}
      {isRoyal && (
        <div className="relative z-10">
          <RoyalWaveTop />
        </div>
      )}

      <div className={isRoyal ? 'relative z-10 space-y-6 px-6 py-8' : 'space-y-6'}>
        <Reveal variant="fade-up" className="space-y-1 text-center">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[var(--inv-accent)]">
            Rangkaian Acara
          </p>
          <h2
            className={`font-[var(--inv-font-display)] font-semibold text-[var(--inv-ink)] ${
              isRoyal ? 'text-3xl' : 'text-2xl'
            }`}
          >
            Waktu &amp; Lokasi
          </h2>
          {isRoyal && <RoyalOrnamentDivider className="pt-1" />}
        </Reveal>

        <div
          className={
            variant === 'timeline'
              ? 'space-y-4 border-l-2 border-[var(--inv-accent)]/30 pl-4'
              : 'space-y-4'
          }
        >
          {events.map((ev, index) => {
            const hasCoords = typeof ev.lat === 'number' && typeof ev.lng === 'number';
            const mapOpen = openMapIndex === index;
            return (
              <Reveal
                key={`${ev.type}-${ev.title}-${index}`}
                variant="fade-up"
                delay={index * 0.08}
              >
                <article
                  className={`space-y-3 rounded-[var(--inv-radius)] border border-[var(--inv-border)] p-5 ${
                    isRoyal
                      ? 'bg-[var(--inv-surface)]/95 shadow-sm backdrop-blur-xs'
                      : 'bg-[var(--inv-surface-muted)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3
                      className={`font-[var(--inv-font-display)] font-semibold text-[var(--inv-ink)] ${
                        isRoyal ? 'text-2xl' : 'text-lg'
                      }`}
                    >
                      {ev.title}
                    </h3>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--inv-accent)]">
                      {ev.type}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs text-[var(--inv-muted)]">
                    <p className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--inv-accent)]" />
                      <span>{formatEventDate(ev.date)}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--inv-accent)]" />
                      <span className="tabular-nums">
                        {ev.startTime}
                        {ev.endTime ? ` – ${ev.endTime} WIB` : ' WIB – Selesai'}
                      </span>
                    </p>
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--inv-accent)]" />
                      <div>
                        <p className="font-medium text-[var(--inv-ink)]">{ev.venue}</p>
                        <p className="mt-0.5 leading-relaxed">{ev.address}</p>
                      </div>
                    </div>
                  </div>

                  {isRoyal && hasCoords && mapOpen && (
                    <div className="overflow-hidden rounded-xl border border-[var(--inv-border)] bg-[var(--inv-surface-muted)]">
                      <iframe
                        title={`Denah Lokasi ${ev.title}`}
                        src={`https://maps.google.com/maps?q=${ev.lat},${ev.lng}&z=15&output=embed`}
                        loading="lazy"
                        className="h-48 w-full border-0"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 pt-1">
                    {isRoyal && hasCoords && (
                      <button
                        type="button"
                        onClick={() => setOpenMapIndex(mapOpen ? null : index)}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--inv-border)] bg-[var(--inv-surface-muted)] px-4 py-2 text-xs font-medium text-[var(--inv-ink)] transition-colors hover:bg-[var(--inv-accent-soft)] whitespace-nowrap"
                      >
                        <MapPin className="h-3.5 w-3.5 text-[var(--inv-accent)]" />
                        {mapOpen ? 'Tutup Denah' : 'Denah Lokasi'}
                      </button>
                    )}

                    {ev.mapUrl && (
                      <a
                        href={ev.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--inv-accent)]/40 bg-[var(--inv-surface)] px-4 py-2 text-xs font-medium text-[var(--inv-accent)] transition-colors hover:bg-[var(--inv-accent-soft)] whitespace-nowrap"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        Buka Google Maps
                      </a>
                    )}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>

      {isRoyal && (
        <div className="relative z-10">
          <RoyalWaveBottom />
        </div>
      )}
    </section>
  );
}
