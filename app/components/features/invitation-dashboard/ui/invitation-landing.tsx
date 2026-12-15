import { ArrowRight, Layers, Sparkles } from 'lucide-react';
import { Link } from 'react-router';

export function InvitationPlatformHero({
  templateCount,
  sampleSlug,
}: {
  templateCount: number;
  sampleSlug: string;
}) {
  return (
    <div className="space-y-6">
      <section className="rounded-[var(--radius-base)] border border-hairline bg-card p-8 shadow-sm">
        <div className="max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-elevated px-3 py-1 text-xs font-medium text-muted">
            <Sparkles className="h-3.5 w-3.5 text-[var(--inv-accent)]" />
            Platform Undangan Digital Multi-Template
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Satu Engine Modular, Banyak Gaya Undangan.
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            Kelola data acara, ucapan tamu, dan konfirmasi RSVP dalam satu dashboard, lalu pilih template yang sesuai untuk langsung dipublikasikan ke tautan personal tamu Anda.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/invitations/dashboard"
              className="inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-xs font-semibold text-on-ink hover:opacity-90"
            >
              Buka Dashboard Klien
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/templates"
              className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface px-4 py-2.5 text-xs font-medium text-foreground hover:bg-neutral/5"
            >
              <Layers className="h-3.5 w-3.5" />
              Lihat {templateCount} Template
            </Link>
            <Link
              to={`/u/${encodeURIComponent(sampleSlug)}?to=Budi%20Santoso`}
              className="inline-flex items-center gap-1.5 px-2 py-2 text-xs font-medium text-muted underline-offset-4 hover:text-foreground hover:underline"
            >
              Demo /u/{sampleSlug}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
