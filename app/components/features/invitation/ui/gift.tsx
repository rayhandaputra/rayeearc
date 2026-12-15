import { useState } from 'react';
import { Check, Copy, Gift } from 'lucide-react';
import type { GiftVariant, InvitationGiftAccount } from '../types';
import { Reveal } from './reveal';

type GiftViewProps = {
  gifts: InvitationGiftAccount[];
  qris?: string;
  giftAddress?: string;
  variant?: GiftVariant;
};

export function GiftView({
  gifts,
  qris,
  giftAddress,
  variant = 'list',
}: GiftViewProps) {
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);

  if (gifts.length === 0 && !qris && !giftAddress) return null;

  const handleCopy = async (key: string, value: string) => {
    let copied = false;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(value);
        copied = true;
      } catch {
        copied = false;
      }
    }
    if (!copied && typeof document !== 'undefined') {
      try {
        const el = document.createElement('textarea');
        el.value = value;
        el.setAttribute('readonly', '');
        el.className = 'sr-only';
        document.body.appendChild(el);
        el.select();
        copied = document.execCommand('copy');
        document.body.removeChild(el);
      } catch {
        copied = false;
      }
    }
    if (copied) {
      setCopiedIndex(key);
      setTimeout(() => setCopiedIndex(null), 2000);
    }
  };

  return (
    <section className="space-y-5 border-t border-[var(--inv-border)] px-6 py-10">
      <Reveal variant="fade-up" className="space-y-1 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[var(--inv-accent-soft)] text-[var(--inv-accent)]">
          <Gift className="h-5 w-5" />
        </div>
        <p className="pt-2 text-[11px] font-medium tracking-[0.2em] uppercase text-[var(--inv-accent)]">
          Tanda Kasih
        </p>
        <h2
          className={`font-[var(--inv-font-display)] font-semibold text-[var(--inv-ink)] ${
            variant === 'royal' ? 'text-3xl' : 'text-2xl'
          }`}
        >
          Wedding Gift
        </h2>
        <p className="mx-auto max-w-sm text-xs leading-relaxed text-[var(--inv-muted)]">
          Doa restu Anda merupakan karunia terindah bagi kami. Namun jika ingin menyampaikan tanda kasih, dapat melalui rekening berikut:
        </p>
      </Reveal>

      <div className="space-y-3">
        {gifts.map((acc, idx) => {
          const key = `${acc.bank}-${idx}`;
          const isCopied = copiedIndex === key;

          if (variant === 'royal') {
            return (
              <Reveal key={key} variant="fade-up" delay={idx * 0.06}>
                <div className="relative overflow-hidden rounded-[var(--inv-radius)] border border-[var(--inv-border)] bg-[var(--inv-surface)] p-5 shadow-sm">
                  <img
                    src="/images/invitations/royal/gift-card-bg.jpg"
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-45 select-none"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-[var(--inv-surface)]/45" />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <svg
                      viewBox="0 0 40 28"
                      aria-hidden="true"
                      className="h-7 w-10 text-[var(--inv-accent)]/85"
                    >
                      <rect
                        x="1"
                        y="1"
                        width="38"
                        height="26"
                        rx="5"
                        fill="currentColor"
                        fillOpacity="0.18"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <line x1="1" y1="10" x2="39" y2="10" stroke="currentColor" strokeWidth="1" />
                      <line x1="1" y1="18" x2="39" y2="18" stroke="currentColor" strokeWidth="1" />
                      <line x1="14" y1="1" x2="14" y2="27" stroke="currentColor" strokeWidth="1" />
                      <line x1="26" y1="1" x2="26" y2="27" stroke="currentColor" strokeWidth="1" />
                    </svg>
                    <p className="text-sm font-bold tracking-wider uppercase text-[var(--inv-accent)]">
                      {acc.bank}
                    </p>
                  </div>

                  <div className="relative z-10 mt-5 flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-lg font-semibold tracking-wider tabular-nums text-[var(--inv-ink)]">
                        {acc.accountNumber}
                      </p>
                      <p className="mt-1 truncate text-xs font-medium text-[var(--inv-muted)]">
                        a.n. {acc.accountName}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(key, acc.accountNumber)}
                      className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full bg-[var(--inv-accent)] px-4 py-2 text-xs font-semibold text-[var(--inv-on-accent)] shadow-sm transition-opacity hover:opacity-90"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Salin
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </Reveal>
            );
          }

          return (
            <Reveal key={key} variant="fade-up" delay={idx * 0.06}>
              <div className="flex items-center justify-between gap-3 rounded-[var(--inv-radius)] border border-[var(--inv-border)] bg-[var(--inv-surface-muted)] p-4">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--inv-accent)]">
                    {acc.bank}
                  </p>
                  <p className="font-mono text-base font-semibold tabular-nums text-[var(--inv-ink)]">
                    {acc.accountNumber}
                  </p>
                  <p className="truncate text-xs text-[var(--inv-muted)]">
                    a.n. {acc.accountName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(key, acc.accountNumber)}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-[var(--inv-border)] bg-[var(--inv-surface)] px-3.5 py-2 text-xs font-medium text-[var(--inv-ink)] transition-colors hover:bg-[var(--inv-accent-soft)]"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--inv-accent)]" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Salin
                    </>
                  )}
                </button>
              </div>
            </Reveal>
          );
        })}

        {qris && (
          <Reveal variant="scale">
            <div className="rounded-[var(--inv-radius)] border border-[var(--inv-border)] bg-[var(--inv-surface-muted)] p-4 text-center">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--inv-accent)]">
                QRIS
              </p>
              <img
                src={qris}
                alt="QRIS Kado Pernikahan"
                width={220}
                height={220}
                referrerPolicy="no-referrer"
                className="mx-auto aspect-square w-48 rounded-lg object-contain"
              />
            </div>
          </Reveal>
        )}

        {giftAddress && (
          <Reveal variant="fade-up">
            <div className="rounded-[var(--inv-radius)] border border-[var(--inv-border)] bg-[var(--inv-surface-muted)] p-4 text-xs">
              <p className="font-semibold uppercase tracking-wider text-[var(--inv-accent)]">
                Alamat Kirim Kado
              </p>
              <p className="mt-1 leading-relaxed text-[var(--inv-muted)]">{giftAddress}</p>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
