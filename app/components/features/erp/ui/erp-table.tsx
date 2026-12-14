import { CheckCircle2, Infinity as InfinityIcon } from 'lucide-react';
import { Badge } from '~/components/core';
import { useErpStore } from './erp-context';

export function ErpTable() {
  const { filteredMembers: rows } = useErpStore();
  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--glow-border-strong)] bg-[var(--glow-well)] shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
      <table className="w-full border-collapse text-left text-[12px]">
        <thead>
          <tr className="border-b border-[var(--glow-border-strong)] bg-[var(--glow-hover)] text-[11px] font-semibold text-[var(--glow-text-secondary)]">
            <th className="w-10 border-r border-[var(--glow-border)] px-3 py-2.5 text-center">#</th>
            <th className="border-r border-[var(--glow-border)] px-3.5 py-2.5">Member</th>
            <th className="border-r border-[var(--glow-border)] px-3.5 py-2.5">Paket</th>
            <th className="border-r border-[var(--glow-border)] px-3.5 py-2.5">Kuota</th>
            <th className="border-r border-[var(--glow-border)] px-3.5 py-2.5">Status</th>
            <th className="border-r border-[var(--glow-border)] px-3.5 py-2.5">Pembayaran</th>
            <th className="px-3.5 py-2.5 text-right">Berlaku s/d</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--glow-border)]">
          {rows.map((row, idx) => (
            <tr
              key={row.id}
              className="transition-colors hover:bg-[var(--glow-hover)]/60"
            >
              <td className="border-r border-[var(--glow-border-subtle)] px-3 py-2.5 text-center tabular-nums text-[var(--glow-text-muted)]">
                {idx + 1}
              </td>
              <td className="border-r border-[var(--glow-border-subtle)] px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#bfe6cb] bg-[#dcfce7] text-[10.5px] font-bold tabular-nums text-[#15803d]">
                    {row.badgeNum}
                  </span>
                  <div>
                    <p className="font-semibold text-[var(--glow-text)]">{row.name}</p>
                    <p className="text-[10.5px] tabular-nums text-[var(--glow-text-muted)]">
                      {row.code} · {row.phone}
                    </p>
                  </div>
                </div>
              </td>
              <td className="border-r border-[var(--glow-border-subtle)] px-3.5 py-2.5">
                <p className="font-medium text-[var(--glow-text)]">{row.packageName}</p>
                <p className="text-[10.5px] text-[var(--glow-text-muted)]">{row.packagePrice}</p>
              </td>
              <td className="border-r border-[var(--glow-border-subtle)] px-3.5 py-2.5">
                <Badge variant="outline" className="bg-[var(--glow-surface)]">
                  {row.quotaType === 'unlimited' && (
                    <InfinityIcon className="h-3 w-3 text-[var(--glow-text-muted)]" />
                  )}
                  <span>{row.quotaLabel}</span>
                </Badge>
              </td>
              <td className="border-r border-[var(--glow-border-subtle)] px-3.5 py-2.5">
                <Badge
                  variant={row.status === 'Aktif' ? 'success' : 'danger'}
                  dot
                >
                  {row.status} · {row.daysLeftLabel}
                </Badge>
              </td>
              <td className="border-r border-[var(--glow-border-subtle)] px-3.5 py-2.5">
                <Badge variant={row.payment === 'Lunas' ? 'success' : 'danger'}>
                  <CheckCircle2 className="h-3 w-3" />
                  {row.payment}
                </Badge>
              </td>
              <td className="px-3.5 py-2.5 text-right tabular-nums leading-tight">
                <p className="font-medium text-[var(--glow-text)]">{row.validDayMonth}</p>
                <p className="text-[10.5px] text-[var(--glow-text-muted)]">{row.validYear}</p>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
