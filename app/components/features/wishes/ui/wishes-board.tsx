import { useEffect, useRef, useState } from 'react';
import { MessageCircleHeart, Send } from 'lucide-react';
import { useFetcher } from 'react-router';
import type { WishActionResult, WishEntry } from '../types';

type WishesBoardViewProps = {
  slug: string;
  initialWishes: WishEntry[];
  defaultGuestName?: string;
};

function formatWishDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function WishesBoardView({
  slug,
  initialWishes,
  defaultGuestName,
}: WishesBoardViewProps) {
  const fetcher = useFetcher<WishActionResult>();
  const formRef = useRef<HTMLFormElement | null>(null);
  const [items, setItems] = useState<WishEntry[]>(initialWishes);
  const isSubmitting = fetcher.state !== 'idle';
  const initialName =
    defaultGuestName && defaultGuestName !== 'Tamu Undangan' ? defaultGuestName : '';

  useEffect(() => {
    setItems(initialWishes);
  }, [initialWishes]);

  useEffect(() => {
    const newWish = fetcher.data?.wish;
    if (fetcher.state === 'idle' && fetcher.data?.ok && newWish) {
      setItems((prev) =>
        prev.some((w) => w.id === newWish.id) ? prev : [newWish, ...prev],
      );
      formRef.current?.reset();
    }
  }, [fetcher.state, fetcher.data]);

  return (
    <section id="wishes" className="space-y-5 border-t border-[var(--inv-border)] px-6 py-10 pb-24">
      <div className="space-y-1 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[var(--inv-accent-soft)] text-[var(--inv-accent)]">
          <MessageCircleHeart className="h-5 w-5" />
        </div>
        <p className="pt-2 text-[11px] font-medium tracking-[0.2em] uppercase text-[var(--inv-accent)]">
          Doa &amp; Harapan
        </p>
        <h2 className="font-[var(--inv-font-display)] text-2xl font-semibold text-[var(--inv-ink)]">
          Ucapan Tamu
        </h2>
      </div>

      <fetcher.Form
        ref={formRef}
        method="post"
        action={`/u/${encodeURIComponent(slug)}/wishes`}
        className="space-y-3 rounded-[var(--inv-radius)] border border-[var(--inv-border)] bg-[var(--inv-surface-muted)] p-5"
      >
        <input type="hidden" name="intent" value="wish-submit" />
        <div className="sr-only" aria-hidden="true">
          <label htmlFor={`wish-website-${slug}`}>Website</label>
          <input
            id={`wish-website-${slug}`}
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            defaultValue=""
          />
        </div>

        {fetcher.data?.error && (
          <p className="rounded-lg border border-[var(--inv-border)] bg-[var(--inv-surface)] px-3 py-2 text-xs font-medium text-[var(--inv-accent)]">
            {fetcher.data.error}
          </p>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor={`wish-name-${slug}`}
            className="block text-xs font-medium text-[var(--inv-ink)]"
          >
            Nama Anda
          </label>
          <input
            id={`wish-name-${slug}`}
            name="name"
            type="text"
            required
            defaultValue={initialName}
            placeholder="Nama pengirim ucapan"
            className="w-full rounded-xl border border-[var(--inv-border)] bg-[var(--inv-surface)] px-3.5 py-2.5 text-sm text-[var(--inv-ink)] focus:border-[var(--inv-accent)] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`wish-msg-${slug}`}
            className="block text-xs font-medium text-[var(--inv-ink)]"
          >
            Ucapan &amp; Doa
          </label>
          <textarea
            id={`wish-msg-${slug}`}
            name="message"
            required
            rows={3}
            placeholder="Tuliskan doa dan ucapan hangat untuk mempelai..."
            className="w-full rounded-xl border border-[var(--inv-border)] bg-[var(--inv-surface)] px-3.5 py-2.5 text-sm text-[var(--inv-ink)] focus:border-[var(--inv-accent)] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--inv-accent)] px-5 py-3 text-sm font-semibold text-[var(--inv-on-accent)] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          {isSubmitting ? 'Mengirim...' : 'Kirim Ucapan'}
        </button>
      </fetcher.Form>

      <div className="space-y-3">
        {items.length === 0 ? (
          <p className="py-4 text-center text-xs text-[var(--inv-muted)]">
            Jadilah yang pertama memberikan doa terbaik untuk mempelai.
          </p>
        ) : (
          items.map((wish) => (
            <article
              key={wish.id}
              className="space-y-1.5 rounded-[var(--inv-radius)] border border-[var(--inv-border)] bg-[var(--inv-surface)] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[var(--inv-ink)]">{wish.name}</p>
                <span className="text-[11px] text-[var(--inv-muted)]">
                  {formatWishDate(wish.createdAt)}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--inv-muted)]">{wish.message}</p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
