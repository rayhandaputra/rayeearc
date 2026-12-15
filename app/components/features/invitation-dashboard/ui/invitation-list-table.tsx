import { ExternalLink, Pencil } from 'lucide-react';
import { Link } from 'react-router';
import { Badge } from '~/components/core';
import type { DashboardInvitationRecord } from '../types';

function formatDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function InvitationListTable({
  invitations,
}: {
  invitations: DashboardInvitationRecord[];
}) {
  if (invitations.length === 0) {
    return (
      <div className="rounded-[var(--radius-base)] border border-hairline bg-card p-10 text-center">
        <p className="text-sm font-medium text-foreground">Belum ada undangan yang cocok</p>
        <p className="mt-1 text-xs text-muted">
          Ubah filter pencarian atau klik &ldquo;Buat Undangan&rdquo; untuk memulai.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[var(--radius-base)] border border-hairline bg-card">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-hairline bg-elevated text-xs uppercase text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Undangan</th>
              <th className="px-4 py-3 font-medium">Slug</th>
              <th className="px-4 py-3 font-medium">Template</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Diperbarui</th>
              <th className="px-4 py-3 text-right font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {invitations.map((inv) => {
              const couple = `${inv.data.couple.bride.nickname} & ${inv.data.couple.groom.nickname}`;
              const variant =
                inv.status === 'published'
                  ? 'success'
                  : inv.status === 'expired'
                    ? 'danger'
                    : 'outline';
              return (
                <tr key={inv.id} className="hover:bg-neutral/5">
                  <td className="px-4 py-3 font-medium text-foreground">{couple}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">/u/{inv.slug}</td>
                  <td className="px-4 py-3 text-xs text-muted">{inv.templateId}</td>
                  <td className="px-4 py-3">
                    <Badge variant={variant}>{inv.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">
                    {formatDate(inv.updatedAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        to={`/u/${encodeURIComponent(inv.slug)}?to=Tamu%20VIP`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-hairline px-2.5 py-1.5 text-xs font-medium text-muted hover:text-foreground"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Lihat
                      </Link>
                      <Link
                        to={`/invitations/dashboard/${encodeURIComponent(inv.id)}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-ink px-2.5 py-1.5 text-xs font-medium text-on-ink hover:opacity-90"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
