import { AlertCircle } from 'lucide-react';
import { Badge } from '~/components/core';
import { useErpStore } from './erp-context';

export function ErpKpiStripView() {
  const { initial, setActiveFilter } = useErpStore();

  return (
    <div className="grid grid-cols-1 divide-y divide-[var(--glow-border)] border-t border-[var(--glow-border)] sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
      <div className="flex items-center gap-2 px-6 py-3 text-[12px]">
        <span className="text-[var(--glow-text-muted)]">Tingkat aktif:</span>
        <strong className="text-[16px] font-bold tabular-nums text-[var(--glow-text)]">
          {initial.activeRate}
        </strong>
        <Badge variant="outline" className="rounded px-1.5 py-0 text-[9.5px] font-semibold">
          PRO
        </Badge>
      </div>

      <div className="flex items-center gap-2 px-6 py-3 text-[12px]">
        <span className="text-[var(--glow-text-muted)]">Pertumbuhan dari bulan lalu:</span>
        <strong className="text-[16px] font-bold tabular-nums text-[#16a34a]">
          {initial.growthRate}
        </strong>
        <Badge variant="outline" className="rounded px-1.5 py-0 text-[9.5px] font-semibold">
          PRO
        </Badge>
      </div>

      <div className="flex items-center gap-2 px-6 py-3 text-[12px]">
        <span className="text-[var(--glow-text-muted)]">Member baru bulan ini:</span>
        <strong className="text-[16px] font-bold tabular-nums text-[var(--glow-text)]">
          {initial.newMembersCount}
        </strong>
        <Badge variant="outline" className="rounded px-1.5 py-0 text-[9.5px] font-semibold">
          PRO
        </Badge>
      </div>

      <button
        type="button"
        onClick={() => setActiveFilter('perpanjang')}
        className="flex items-center justify-start gap-1.5 px-6 py-3 text-[12px] font-medium text-[#dc2626] transition-colors hover:bg-[var(--glow-hover)]/60 lg:justify-end"
      >
        <AlertCircle className="h-3.5 w-3.5" />
        <span>{initial.attentionCount} perlu perhatian</span>
      </button>
    </div>
  );
}
