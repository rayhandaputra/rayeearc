import { useEffect, useState } from 'react';
import {
  Bike,
  Check,
  GraduationCap,
  Send,
  ShoppingBag,
  Sparkles,
  Wallet,
  Zap,
} from 'lucide-react';
import { formatIdr } from '../format';
import type { TvBudgetAllocation } from '../tv-health-types';
import type { AllocationPlanPayload } from './catatu-api';

interface CatatuRencanaTabProps {
  budgets: TvBudgetAllocation[];
  totalBudget: number;
  totalSpent: number;
  hideAmounts: boolean;
  isHusband: boolean;
  allocationPlan: AllocationPlanPayload | null;
  onExecuteBatchTransfer: (items: AllocationPlanPayload['istri_items']) => Promise<void>;
  onRescueToSuami: () => Promise<void>;
  onOpenCategories: () => void;
}

const ICONS = [ShoppingBag, Zap, Bike, GraduationCap, Wallet];
const ICON_COLORS = [
  'bg-[#FBEAE3] text-[#A63D17]',
  'bg-[#FCE9D8] text-[#B45309]',
  'bg-[#FDE8E8] text-[#B91C1C]',
  'bg-[#FEF3C7] text-[#A16207]',
  'bg-[#EDE9FE] text-[#6D28D9]',
];

function formatCompact(n: number): string {
  if (n >= 1_000_000) {
    const jt = n / 1_000_000;
    return `${Number.isInteger(jt) ? jt : jt.toFixed(1).replace('.', ',')}jt`;
  }
  if (n >= 1_000) return `${Math.round(n / 1_000)}rb`;
  return String(n);
}

export function CatatuRencanaTab({
  budgets,
  totalBudget,
  totalSpent,
  hideAmounts,
  isHusband,
  allocationPlan,
  onExecuteBatchTransfer,
  onRescueToSuami,
  onOpenCategories,
}: CatatuRencanaTabProps) {
  const [subTab, setSubTab] = useState<'anggaran' | 'belanja' | 'saran'>('anggaran');
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!allocationPlan?.istri_items) return;
    const init: Record<string, boolean> = {};
    for (const item of allocationPlan.istri_items) {
      init[`${item.kind}:${item.coa_id}:${item.name}`] = true;
    }
    setSelectedIds(init);
  }, [allocationPlan?.period_key, allocationPlan?.istri_items?.length]);

  const remaining = Math.max(0, totalBudget - totalSpent);
  const pct = totalBudget > 0 ? Math.min(100, Math.round((totalSpent / totalBudget) * 100)) : 0;

  const filteredBudgets =
    subTab === 'belanja' ? budgets.filter((b) => b.spent > 0) : budgets;

  const checkedIstriItems = (allocationPlan?.istri_items ?? []).filter(
    (item) => selectedIds[`${item.kind}:${item.coa_id}:${item.name}`] !== false,
  );
  const checkedTotal = checkedIstriItems.reduce((s, i) => s + i.amount, 0);

  return (
    <div className="flex flex-col gap-3.5 pb-2">
      {/* Hero Card: Total Anggaran Aktif */}
      <section className="rounded-[20px] border border-[#E8DFD5] bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[12px] font-medium text-[#6C625F]">Total Anggaran Aktif</span>
          <span className="rounded-full bg-[#DDF3E4] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E6B43]">
            {pct}% Terpakai
          </span>
        </div>
        <div className="mt-1 font-mono text-[26px] font-bold tracking-tight tabular-nums text-[#2B1E20]">
          {formatIdr(totalBudget, hideAmounts)}
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#F2EAE2]">
          <div
            className="h-full rounded-full bg-[#A63D17] transition-all"
            style={{ width: `${Math.max(4, pct)}%` }}
          />
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-[#F2EAE2] pt-2.5 text-[12px]">
          <div>
            <p className="text-[11px] text-[#6C625F]">Sudah Terpakai</p>
            <p className="font-mono font-bold tabular-nums text-[#2B1E20]">
              {formatIdr(totalSpent, hideAmounts)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-[#6C625F]">Sisa Tersedia</p>
            <p className="font-mono font-bold tabular-nums text-[#1E6B43]">
              {formatIdr(remaining, hideAmounts)}
            </p>
          </div>
        </div>
      </section>

      {/* Segmented 3-Pill */}
      <div className="grid grid-cols-3 rounded-full border border-[#E8DFD5] bg-[#F5EFE8] p-1 text-[12px]">
        {[
          { id: 'anggaran', label: 'Anggaran' },
          { id: 'belanja', label: 'Belanja' },
          { id: 'saran', label: isHusband ? 'Distribusi' : 'Saran Lainnya' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as 'anggaran' | 'belanja' | 'saran')}
            className={`rounded-full py-1.5 font-semibold transition ${
              subTab === t.id
                ? 'bg-white text-[#2B1E20] shadow-sm'
                : 'text-[#6C625F]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'saran' ? (
        <div className="space-y-3">
          {/* Batch Transfer Checklist (Suami) + Breakdown Receipt (Istri) */}
          {allocationPlan && (
            <section className="rounded-[20px] border border-[#E8DFD5] bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[14px] font-bold text-[#2B1E20]">
                    {isHusband ? 'Batch Transfer Istri' : 'Rincian Pembagian Transfer Suami'}
                  </h3>
                  <p className="text-[11px] text-[#6C625F]">
                    {isHusband
                      ? `Dari ${allocationPlan.payroll_coa.name} -> ${allocationPlan.wife_target_coa.name}`
                      : 'Daftar pos anggaran untuk dipisah ke kantong tabungan'}
                  </p>
                </div>
                <span className="font-mono text-[13px] font-bold tabular-nums text-[#A63D17]">
                  {formatIdr(isHusband ? checkedTotal : allocationPlan.istri_total, hideAmounts)}
                </span>
              </div>

              <div className="mt-3 space-y-1.5">
                {allocationPlan.istri_items.map((item) => {
                  const key = `${item.kind}:${item.coa_id}:${item.name}`;
                  const checked = selectedIds[key] !== false;
                  return (
                    <label
                      key={key}
                      className="flex items-center justify-between rounded-xl border border-[#F2EAE2] bg-[#FAF6F0] px-3 py-2 text-[12px]"
                    >
                      <span className="flex items-center gap-2">
                        {isHusband ? (
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setSelectedIds((p) => ({ ...p, [key]: e.target.checked }))
                            }
                            className="h-4 w-4 accent-[#A63D17]"
                          />
                        ) : (
                          <Check className="h-3.5 w-3.5 text-[#1E6B43]" />
                        )}
                        <span className="font-medium text-[#2B1E20]">{item.name}</span>
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-[#2B1E20]">
                        {formatIdr(item.amount, hideAmounts)}
                      </span>
                    </label>
                  );
                })}
              </div>

              {isHusband && (
                <button
                  type="button"
                  disabled={busy || checkedIstriItems.length === 0}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await onExecuteBatchTransfer(checkedIstriItems);
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#A63D17] py-2.5 text-[12.5px] font-semibold text-white disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {busy
                    ? 'Memproses Transfer...'
                    : `Transfer Batch (${formatIdr(checkedTotal, hideAmounts)})`}
                </button>
              )}
            </section>
          )}

          {/* Rescue Unallocated -> Suami */}
          {isHusband && allocationPlan && allocationPlan.unallocated_amount > 0 && (
            <section className="rounded-[20px] border border-[#E8DFD5] bg-[#FEF3C7]/55 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-[13px] font-bold text-[#92400E]">
                    Sisa Belum Teranggarkan
                  </h4>
                  <p className="mt-0.5 text-[11.5px] text-[#78350F]">
                    {allocationPlan.suami_needs_rescue
                      ? 'Hutang Suami melebihi saldo free wallet. Alihkan sisa ini ke wallet Suami.'
                      : 'Dana sisa siklus setelah seluruh pos anggaran & tagihan.'}
                  </p>
                </div>
                <span className="font-mono text-[14px] font-bold tabular-nums text-[#92400E]">
                  {formatIdr(allocationPlan.unallocated_amount, hideAmounts)}
                </span>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onRescueToSuami();
                  } finally {
                    setBusy(false);
                  }
                }}
                className="mt-3 w-full rounded-full bg-[#2B1E20] py-2 text-[12px] font-semibold text-white"
              >
                Amankan Sisa ke Wallet Suami
              </button>
            </section>
          )}
        </div>
      ) : (
        /* Kantong Pengeluaran List */
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-[12.5px] font-semibold text-[#2B1E20]">
              Kantong Pengeluaran ({filteredBudgets.length} Pos)
            </h3>
            <button
              type="button"
              onClick={onOpenCategories}
              className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#A63D17]"
            >
              <Sparkles className="h-3 w-3" /> Otomatis dari Chat
            </button>
          </div>

          {filteredBudgets.map((b, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            const colorCls = ICON_COLORS[idx % ICON_COLORS.length];
            const rem = Math.max(0, b.budget - b.spent);
            const barPct = b.budget > 0 ? Math.min(100, Math.round((b.spent / b.budget) * 100)) : 0;
            return (
              <div
                key={b.id}
                className="rounded-[20px] border border-[#E8DFD5] bg-white p-3.5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${colorCls}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-bold text-[#2B1E20]">{b.name}</p>
                      <p className="text-[11.5px] text-[#6C625F]">
                        Sisa {formatIdr(rem, hideAmounts)} · {b.holder_label}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right font-mono text-[12px] font-semibold tabular-nums text-[#2B1E20]">
                    {hideAmounts ? '••••' : `${formatIdr(b.spent)} / ${formatCompact(b.budget)}`}
                  </div>
                </div>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F2EAE2]">
                  <div
                    className="h-full rounded-full bg-[#A63D17]"
                    style={{ width: `${barPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
