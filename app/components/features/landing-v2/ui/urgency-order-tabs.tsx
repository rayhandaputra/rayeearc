import { useState } from "react";
import type { OrderTrack } from "../types";

type UrgencyOrderTabsProps = {
  tracks: OrderTrack[];
};

export function UrgencyOrderTabs({ tracks }: UrgencyOrderTabsProps) {
  const [selected, setSelected] = useState<"self" | "express">("self");
  const current = tracks.find((t) => t.key === selected) ?? tracks[0];

  return (
    <div className="space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--pal-brand)]">
          ALUR PEMESANAN ADAPTIF
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-[var(--pal-ink)]">
          Pesan Sesuai Ritme Waktu Anda
        </h2>
        <p className="text-sm sm:text-base text-[var(--pal-muted)]">
          Punya waktu luang untuk berkreasi mandiri atau sedang dikejar tenggat waktu acara? Pilih jalur yang paling pas.
        </p>
      </div>

      {/* Urgency Switcher */}
      <div className="flex justify-center">
        <div className="inline-flex flex-wrap justify-center gap-2 p-1.5 rounded-full bg-[var(--pal-surface)] border border-[var(--pal-border)]">
          {tracks.map((track) => {
            const active = track.key === selected;
            return (
              <button
                key={track.key}
                type="button"
                onClick={() => setSelected(track.key)}
                className={`px-6 py-3 rounded-full text-sm font-bold transition-all ${
                  active
                    ? "bg-[var(--pal-ink)] text-[var(--pal-on-dark)] shadow-sm"
                    : "text-[var(--pal-muted)] hover:text-[var(--pal-ink)]"
                }`}
              >
                {track.tabLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Track Card */}
      <div className="rounded-3xl bg-[var(--pal-surface-elevated)] border border-[var(--pal-border)] p-6 sm:p-10 shadow-sm space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--pal-border)] pb-6">
          <div>
            <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-[var(--pal-accent)] text-[var(--pal-ink)] mb-2">
              {current.badge}
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[var(--pal-ink)]">
              {current.headline}
            </h3>
          </div>
          <a
            href={current.href}
            className="px-6 py-3.5 rounded-full text-sm font-bold bg-[var(--pal-ink)] text-[var(--pal-on-dark)] hover:opacity-90 transition-opacity shrink-0 text-center"
          >
            {current.ctaLabel}
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {current.steps.map((step) => (
            <div
              key={step.num}
              className="p-6 rounded-2xl bg-[var(--pal-surface)] border border-[var(--pal-border)] space-y-3"
            >
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[var(--pal-brand)] text-white text-sm font-extrabold">
                {step.num}
              </span>
              <h4 className="text-lg font-bold text-[var(--pal-ink)]">{step.title}</h4>
              <p className="text-sm text-[var(--pal-muted)] leading-relaxed">{step.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
