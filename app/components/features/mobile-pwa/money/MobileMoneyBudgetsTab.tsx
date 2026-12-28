import { useState } from 'react';
import { ChevronDown, ChevronUp, Settings2 } from 'lucide-react';
import type { TvBudgetAllocation } from './tv-health-types';
import { formatIdr } from './format';

interface MobileMoneyBudgetsTabProps {
  budgets: TvBudgetAllocation[];
  totalExpenseBudget: number;
  hideAmounts: boolean;
  onOpenCategories: () => void;
}

export function MobileMoneyBudgetsTab({
  budgets,
  totalExpenseBudget,
  hideAmounts,
  onOpenCategories,
}: MobileMoneyBudgetsTabProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  const totalBudget =
    totalExpenseBudget > 0 ? totalExpenseBudget : budgets.reduce((s, b) => s + b.budget, 0);
  const totalAdj = budgets.reduce((s, b) => s + (b.adjustment_amount ?? 0), 0);
  const pctSpent = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  return (
    <div className="flex flex-col gap-3">
      {/* Summary Card */}
      <section className="rounded-[20px] border border-[#e5ece8] bg-[#ffffff] p-4 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-bold text-[#111827]">Master Anggaran &amp; Jatah</h2>
            <p className="mt-0.5 text-[11.5px] text-[#78716c]">
              {budgets.length} Kategori · Terpakai {formatIdr(totalSpent, hideAmounts)} /{' '}
              {formatIdr(totalBudget, hideAmounts)} ({pctSpent}%)
            </p>
            {totalAdj < 0 && (
              <p className="mt-1 text-[11px] font-semibold text-amber-800">
                Penyesuaian Gali Lobang: {formatIdr(totalAdj, hideAmounts)}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onOpenCategories}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#e5ece8] bg-white px-3 py-1.5 text-[11px] font-bold text-[#065f46]"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Kelola
          </button>
        </div>
      </section>

      {/* Budget Cards */}
      <div className="flex flex-col gap-2">
        {budgets.length === 0 ? (
          <div className="rounded-[20px] border border-[#e5ece8] bg-[#ffffff] p-6 text-center text-[12.5px] text-[#78716c]">
            Belum ada pos anggaran aktif di siklus ini.
          </div>
        ) : (
          budgets.map((item) => {
            const remaining = Math.max(0, item.budget - item.spent);
            const pctUsed =
              item.budget > 0 ? Math.min(100, Math.round((item.spent / item.budget) * 100)) : 0;
            const hasSubs = item.sub_categories.length > 0;
            const isExpanded = expandedId === item.id;
            const over = item.spent > item.budget && item.budget > 0;

            return (
              <div
                key={item.id}
                className="rounded-[18px] border border-[#e5ece8] bg-[#ffffff] p-3.5 shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => (hasSubs ? setExpandedId(isExpanded ? null : item.id) : undefined)}
                  className={`w-full text-left ${hasSubs ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color_hex || '#065f46' }}
                        />
                        <span className="truncate text-[13.5px] font-bold text-[#111827]">
                          {item.name}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#78716c]">
                        {item.holder_label}
                        {hasSubs ? ` · ${item.sub_categories.length} sub-kategori` : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[12px] font-bold tabular-nums ${
                          over ? 'text-[#b91c1c]' : 'text-[#15803d]'
                        }`}
                      >
                        Sisa {formatIdr(remaining, hideAmounts)}
                      </span>
                      {hasSubs &&
                        (isExpanded ? (
                          <ChevronUp className="h-4 w-4 text-[#78716c]" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-[#78716c]" />
                        ))}
                    </div>
                  </div>

                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#e5efe9]">
                    <div
                      className={`h-full rounded-full ${over ? 'bg-red-600' : 'bg-[#3f8f5f]'}`}
                      style={{ width: `${pctUsed}%` }}
                    />
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[10.5px] tabular-nums text-[#78716c]">
                    <span>Terpakai {formatIdr(item.spent, hideAmounts)} ({pctUsed}%)</span>
                    <span>dari {formatIdr(item.budget, hideAmounts)}</span>
                  </div>

                  {(item.adjustment_amount ?? 0) !== 0 && (
                    <div className="mt-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-[10.5px] font-medium text-amber-800">
                      Penyesuaian {formatIdr(item.adjustment_amount ?? 0, hideAmounts)}
                      {item.adjustment_note ? ` · ${item.adjustment_note}` : ''}
                    </div>
                  )}
                </button>

                {hasSubs && isExpanded && (
                  <div className="mt-3 flex flex-col gap-1.5 border-t border-[#e5ece8] pt-2.5">
                    {item.sub_categories.map((sub) => {
                      const subRem = Math.max(0, sub.budget - sub.spent);
                      return (
                        <div
                          key={sub.id}
                          className="flex items-center justify-between gap-2 rounded-xl bg-[#eef3f0] px-3 py-2"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-[12px] font-semibold text-[#111827]">
                              {sub.name}
                            </div>
                            <div className="text-[10.5px] text-[#78716c]">
                              Pengelola: {sub.holder_label}
                            </div>
                          </div>
                          <div className="text-right text-[11px] tabular-nums">
                            <div className="font-bold text-[#111827]">
                              {formatIdr(sub.budget, hideAmounts)}
                            </div>
                            <div className="text-[#57534e]">
                              Sisa {formatIdr(subRem, hideAmounts)}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
