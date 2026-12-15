import { Link } from 'react-router';
import { AlertTriangle, ArrowLeft, Clock, Lock, SearchX } from 'lucide-react';

export type RouteErrorViewProps = {
  status: number;
  message: string;
  homeTo?: string;
  homeLabel?: string;
};

function getErrorMeta(status: number) {
  if (status === 403) {
    return {
      title: 'Akses Ditolak',
      hint: 'Anda tidak memiliki izin untuk membuka halaman ini.',
      Icon: Lock,
    };
  }
  if (status === 404) {
    return {
      title: 'Halaman Tidak Ditemukan',
      hint: 'Tautan yang Anda buka mungkin salah atau sudah dipindahkan.',
      Icon: SearchX,
    };
  }
  if (status === 410) {
    return {
      title: 'Undangan Tidak Aktif',
      hint: 'Masa tayang undangan ini telah berakhir atau belum dipublikasikan.',
      Icon: Clock,
    };
  }
  return {
    title: 'Terjadi Kesalahan',
    hint: 'Permintaan tidak dapat diproses saat ini. Silakan coba lagi beberapa saat.',
    Icon: AlertTriangle,
  };
}

export function RouteErrorView({
  status,
  message,
  homeTo = '/',
  homeLabel = 'Kembali ke Beranda',
}: RouteErrorViewProps) {
  const { title, hint, Icon } = getErrorMeta(status);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--glow-bg)] px-4 py-12 text-[var(--glow-text)]">
      <section className="w-full max-w-md rounded-2xl border border-[var(--glow-border-subtle)] bg-[var(--glow-surface)] p-7 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[var(--glow-border-subtle)] bg-[var(--glow-well)] text-[var(--inv-accent)]">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="mt-4 text-xs font-semibold tracking-widest uppercase text-[var(--glow-text-muted)]">
          Error {status}
        </p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-[var(--glow-text)]">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--glow-text-muted)]">
          {message || hint}
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            to={homeTo}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--glow-text)] px-5 py-2.5 text-xs font-semibold text-[var(--glow-surface)] transition-opacity hover:opacity-90"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {homeLabel}
          </Link>
        </div>
      </section>
    </main>
  );
}
