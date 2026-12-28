import { useState } from 'react';
import { CalendarCog, X } from 'lucide-react';
import type { TvMonthlyProjectionItem } from './tv-health-types';
import { formatIdr, formatSignedIdr } from './format';

interface MobileMoneyProjectionTabProps {
  items: TvMonthlyProjectionItem[];
  hideAmounts: boolean;
  onEditSalary: () => void;
}

export function MobileMoneyProjectionTab({
  items,
  hideAmounts,
  onEditSalary,
}: MobileMoneyProjectionTabProps) {
  const [selected, setSelected] = useState<TvMonthlyProjectionItem | null>(null);

  const surplusCount = items.filter((i) => i.status === 'SURPLUS').length;
  const deficitCount = items.filter((i) => i.status === 'DEFICIT').length;

  return (
    <div className="flex flex-col gap-3">
      <section className="rounded-[20px] border border-[#e5ece8] bg-[#ffffff] p-4 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-bold text-[#111827]">Proyeksi Bulanan (6 Siklus)</h2>
            <p className="mt-0.5 text-[11.5px] text-[#78716c]">
              2 bulan belakang · 1 aktif · 3 depan ({surplusCount} Sehat · {deficitCount} Kurang)
            </p>
          </div>
          <button
            type="button"
            onClick={onEditSalary}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#e5ece8] bg-white px-3 py-1.5 text-[11px] font-bold text-[#065f46]"
          >
            <CalendarCog className="h-3.5 w-3.5" />
            Jadwal Gaji
          </button>
        </div>
      </section>

      <div className="flex flex-col gap-2">
        {items.length === 0 ? (
          <div className="rounded-[20px] border border-[#e5ece8] bg-[#ffffff] p-6 text-center text-[12.5px] text-[#78716c]">
            Data proyeksi bulanan belum tersedia.
          </div>
        ) : (
          items.map((item) => {
            const isCurrent = item.relation === 'CURRENT';
            const isPre = item.status === 'PRE_RECORDING';
            const badge =
              item.status === 'PRE_RECORDING'
                ? { text: '• Belum Mulai', cls: 'bg-[#e7e2da] text-[#57534e]' }
                : item.status === 'DEFICIT'
                  ? { text: '• Kurang', cls: 'bg-red-100 text-red-700' }
                  : item.status === 'TIGHT'
                    ? { text: '• Tipis', cls: 'bg-amber-100 text-amber-800' }
                    : { text: '• Sehat', cls: 'bg-emerald-100 text-emerald-700' };
            const relLabel =
              item.relation === 'PAST' ? 'Lalu' : item.relation === 'CURRENT' ? 'AKTIF' : 'Depan';

            return (
              <button
                key={item.period_key}
                type="button"
                onClick={() => setSelected(item)}
                className={`rounded-[18px] p-3.5 text-left shadow-sm active:scale-[0.99] ${
                  isCurrent
                    ? 'border-[1.5px] border-[#065f46]/70 bg-[#ffffff]'
                    : 'border border-[#e5ece8] bg-[#ffffff]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[14.5px] font-bold text-[#111827]">{item.label}</span>
                      <span
                        className={`text-[10.5px] font-bold ${
                          isCurrent ? 'text-[#065f46]' : 'text-[#78716c]'
                        }`}
                      >
                        {item.cycle_label ? `${relLabel} · ${item.cycle_label}` : relLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] font-semibold text-[#292524]">
                      {isPre
                        ? 'Sebelum pencatatan dimulai (28 Des 2026)'
                        : `Masuk ${formatIdr(item.total_income, hideAmounts)} − Komitmen ${formatIdr(item.total_commitment, hideAmounts)}`}
                    </p>
                    {!isPre && item.notes.length > 0 && (
                      <p
                        className={`mt-0.5 text-[11px] ${
                          item.status === 'DEFICIT' ? 'text-[#b91c1c]' : 'text-[#57534e]'
                        }`}
                      >
                        {item.notes.join(' · ')}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0 text-right">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badge.cls}`}>
                      {badge.text}
                    </span>
                    <div
                      className={`mt-1.5 text-[14px] font-extrabold tabular-nums ${
                        item.status === 'DEFICIT'
                          ? 'text-[#b91c1c]'
                          : isPre
                            ? 'text-[#78716c]'
                            : 'text-[#15803d]'
                      }`}
                    >
                      {isPre ? '--' : formatSignedIdr(item.net_surplus, hideAmounts)}
                    </div>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Bottom Sheet Rincian Proyeksi */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 pb-5 sm:items-center"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[82vh] w-full max-w-md overflow-y-auto rounded-[24px] border border-[#e5ece8] bg-[#f4f7f5] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-[16px] font-bold text-[#111827]">
                  Rincian Proyeksi · {selected.label}
                </h3>
                {selected.cycle_label && (
                  <p className="mt-0.5 text-[11.5px] text-[#78716c]">
                    Siklus: {selected.cycle_label}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e5ece8] bg-white text-[#57534e]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {selected.status === 'PRE_RECORDING' ? (
              <p className="mt-4 text-[13px] text-[#57534e]">
                Bulan ini sebelum pencatatan keuangan dimulai (mulai siklus 28 Des 2026).
              </p>
            ) : (
              <div className="mt-4 flex flex-col gap-2 text-[12.5px]">
                <Row label="Gaji Tetap" value={formatIdr(selected.salary_amount, hideAmounts)} cls="text-[#15803d]" />
                {selected.extra_income > 0 && (
                  <Row
                    label="Pemasukan Luar Gaji"
                    value={`+${formatIdr(selected.extra_income, hideAmounts)}`}
                    cls="text-[#15803d]"
                  />
                )}
                <Row label="Anggaran Belanja" value={`−${formatIdr(selected.expense_budget, hideAmounts)}`} />
                <Row label="Target Tabungan" value={`−${formatIdr(selected.savings_target, hideAmounts)}`} />
                <Row
                  label="Tagihan Rutin (Listrik/WiFi/BPJS/Sampah)"
                  value={`−${formatIdr(selected.routine_bills, hideAmounts)}`}
                />
                <Row
                  label="Total Cicilan"
                  value={`−${formatIdr(selected.installments_amount, hideAmounts)}`}
                  cls="text-[#065f46]"
                />
                {selected.installments_detail.map((d) => (
                  <Row
                    key={d.title}
                    label={`• ${d.title}`}
                    value={formatIdr(d.amount, hideAmounts)}
                    cls="text-[#78716c]"
                    indent
                  />
                ))}
                {selected.adjustments_amount !== 0 && (
                  <Row
                    label="Penyesuaian / Gali Lobang"
                    value={formatSignedIdr(selected.adjustments_amount, hideAmounts)}
                    cls="text-[#b91c1c]"
                  />
                )}
                {(selected.budgets_detail?.length ?? 0) > 0 && (
                  <div className="mt-2 rounded-2xl border border-[#e5ece8] bg-white p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[12px] font-bold text-[#111827]">
                        Rincian Anggaran &amp; Mutasi Periode
                      </span>
                      <span className="text-[10.5px] font-semibold text-[#78716c]">
                        {selected.budgets_detail!.filter((b) => b.has_activity).length} aktif
                      </span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {selected.budgets_detail!.map((b) => (
                        <div
                          key={b.id}
                          className={`rounded-xl border px-2.5 py-2 text-[11.5px] ${
                            b.has_activity
                              ? 'border-[#e4c8b8] bg-[#fdf9f6]'
                              : 'border-[#eef3f0] bg-[#f8faf9]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1">
                                <span className="font-semibold text-[#111827]">{b.name}</span>
                                <span className="rounded-full bg-[#eef3f0] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#57534e]">
                                  {b.holder_label}
                                </span>
                              </div>
                              {b.has_activity && (
                                <p className="mt-0.5 text-[10.5px] text-[#9a3412]">
                                  {[
                                    b.spent > 0 ? `Pakai ${formatIdr(b.spent, hideAmounts)}` : null,
                                    b.adjustment_amount !== 0
                                      ? `Adj ${formatSignedIdr(b.adjustment_amount, hideAmounts)}`
                                      : null,
                                  ]
                                    .filter(Boolean)
                                    .join(' · ')}
                                </p>
                              )}
                            </div>
                            <div className="shrink-0 text-right tabular-nums">
                              <span
                                className={`font-bold ${
                                  b.remaining < 0
                                    ? 'text-[#b91c1c]'
                                    : b.has_activity
                                      ? 'text-[#9a3412]'
                                      : 'text-[#111827]'
                                }`}
                              >
                                {b.has_activity
                                  ? `Sisa ${formatIdr(b.remaining, hideAmounts)}`
                                  : formatIdr(b.effective_budget, hideAmounts)}
                              </span>
                              {b.has_activity && (
                                <p className="text-[10px] text-[#78716c]">
                                  dari {formatIdr(b.effective_budget, hideAmounts)}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="mt-1 flex items-center justify-between border-t border-[#e5ece8] pt-2.5 text-[14px] font-extrabold">
                  <span className="text-[#111827]">Estimasi Sisa / Defisit</span>
                  <span
                    className={`tabular-nums ${
                      selected.net_surplus < 0 ? 'text-[#b91c1c]' : 'text-[#15803d]'
                    }`}
                  >
                    {formatSignedIdr(selected.net_surplus, hideAmounts)}
                  </span>
                </div>
                {selected.notes.length > 0 && (
                  <p className="mt-2 rounded-xl bg-[#eef3f0] px-3 py-2 text-[11.5px] text-[#57534e]">
                    Catatan: {selected.notes.join(' · ')}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Row({
  label,
  value,
  cls = 'text-[#44403c]',
  indent = false,
}: {
  label: string;
  value: string;
  cls?: string;
  indent?: boolean;
}) {
  return (
    <div className={`flex items-center justify-between gap-2 ${indent ? 'pl-3 text-[11.5px]' : ''}`}>
      <span className={indent ? 'text-[#78716c]' : 'text-[#44403c]'}>{label}</span>
      <span className={`font-bold tabular-nums ${cls}`}>{value}</span>
    </div>
  );
}
