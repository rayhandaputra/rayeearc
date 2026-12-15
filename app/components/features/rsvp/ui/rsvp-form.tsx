import { CheckCircle2, Send } from 'lucide-react';
import { useFetcher } from 'react-router';
import type { RsvpActionResult } from '../types';

type RsvpFormViewProps = {
  slug: string;
  defaultGuestName?: string;
};

export function RsvpFormView({ slug, defaultGuestName }: RsvpFormViewProps) {
  const fetcher = useFetcher<RsvpActionResult>();
  const isSubmitting = fetcher.state !== 'idle';
  const result = fetcher.data;
  const initialName =
    defaultGuestName && defaultGuestName !== 'Tamu Undangan' ? defaultGuestName : '';

  return (
    <section className="space-y-5 border-t border-[var(--inv-border)] px-6 py-10">
      <div className="space-y-1 text-center">
        <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[var(--inv-accent)]">
          Konfirmasi Kehadiran
        </p>
        <h2 className="font-[var(--inv-font-display)] text-2xl font-semibold text-[var(--inv-ink)]">
          RSVP
        </h2>
        <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--inv-muted)]">
          Mohon konfirmasi kehadiran Anda agar kami dapat mempersiapkan penyambutan terbaik.
        </p>
      </div>

      {result?.ok && result.rsvp ? (
        <div className="space-y-2 rounded-[var(--inv-radius)] border border-[var(--inv-border)] bg-[var(--inv-accent-soft)] p-5 text-center">
          <CheckCircle2 className="mx-auto h-7 w-7 text-[var(--inv-accent)]" />
          <p className="text-sm font-semibold text-[var(--inv-ink)]">
            Terima kasih, {result.rsvp.guestName}!
          </p>
          <p className="text-xs text-[var(--inv-muted)]">
            Status kehadiran Anda tercatat sebagai{' '}
            <span className="font-semibold uppercase text-[var(--inv-accent)]">
              {result.rsvp.attendance}
            </span>{' '}
            ({result.rsvp.guestCount} tamu).
          </p>
        </div>
      ) : (
        <fetcher.Form
          method="post"
          action={`/u/${encodeURIComponent(slug)}/rsvp`}
          className="space-y-4 rounded-[var(--inv-radius)] border border-[var(--inv-border)] bg-[var(--inv-surface-muted)] p-5"
        >
          <input type="hidden" name="intent" value="rsvp-submit" />
          <div className="sr-only" aria-hidden="true">
            <label htmlFor={`rsvp-website-${slug}`}>Website</label>
            <input
              id={`rsvp-website-${slug}`}
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              defaultValue=""
            />
          </div>

          {result?.error && (
            <p className="rounded-lg border border-[var(--inv-border)] bg-[var(--inv-surface)] px-3 py-2 text-xs font-medium text-[var(--inv-accent)]">
              {result.error}
            </p>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor={`rsvp-guest-${slug}`}
              className="block text-xs font-medium text-[var(--inv-ink)]"
            >
              Nama Tamu
            </label>
            <input
              id={`rsvp-guest-${slug}`}
              name="guestName"
              type="text"
              required
              defaultValue={initialName}
              placeholder="Masukkan nama lengkap Anda"
              className="w-full rounded-xl border border-[var(--inv-border)] bg-[var(--inv-surface)] px-3.5 py-2.5 text-sm text-[var(--inv-ink)] focus:border-[var(--inv-accent)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor={`rsvp-attendance-${slug}`}
                className="block text-xs font-medium text-[var(--inv-ink)]"
              >
                Kehadiran
              </label>
              <select
                id={`rsvp-attendance-${slug}`}
                name="attendance"
                defaultValue="hadir"
                className="w-full rounded-xl border border-[var(--inv-border)] bg-[var(--inv-surface)] px-3 py-2.5 text-sm text-[var(--inv-ink)] focus:border-[var(--inv-accent)] focus:outline-none"
              >
                <option value="hadir">Hadir</option>
                <option value="ragu">Masih Ragu</option>
                <option value="tidak">Tidak Hadir</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={`rsvp-count-${slug}`}
                className="block text-xs font-medium text-[var(--inv-ink)]"
              >
                Jumlah Tamu
              </label>
              <input
                id={`rsvp-count-${slug}`}
                name="guestCount"
                type="number"
                min={1}
                max={20}
                defaultValue={1}
                className="w-full rounded-xl border border-[var(--inv-border)] bg-[var(--inv-surface)] px-3.5 py-2.5 text-sm text-[var(--inv-ink)] focus:border-[var(--inv-accent)] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={`rsvp-msg-${slug}`}
              className="block text-xs font-medium text-[var(--inv-ink)]"
            >
              Catatan (Opsional)
            </label>
            <textarea
              id={`rsvp-msg-${slug}`}
              name="message"
              rows={2}
              placeholder="Catatan kehadiran atau permintaan khusus"
              className="w-full rounded-xl border border-[var(--inv-border)] bg-[var(--inv-surface)] px-3.5 py-2.5 text-sm text-[var(--inv-ink)] focus:border-[var(--inv-accent)] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--inv-accent)] px-5 py-3 text-sm font-semibold text-[var(--inv-on-accent)] transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {isSubmitting ? 'Mengirim...' : 'Kirim Konfirmasi'}
          </button>
        </fetcher.Form>
      )}
    </section>
  );
}
