import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Eye, EyeOff, Flame, Pencil, Plus, X } from 'lucide-react';
import type { TvActorSummary, TvBillItem, TvHiddenSummary } from './tv-health-types';
import {
  formatActorDisplayName,
  formatIdr,
  getBillOwnerText,
  isBillPaid,
  parseDueDateBadge,
} from './format';

interface MobileMoneyBillsTabProps {
  bills: TvBillItem[];
  actors: TvActorSummary[];
  hiddenSummary?: TvHiddenSummary;
  hideAmounts: boolean;
  onPayBill: (bill: TvBillItem) => void;
  onEditBill: (bill: TvBillItem) => void;
  onToggleBillVisibility: (id: string, isHidden: boolean) => Promise<void>;
  onToggleHiddenMember: (userId: string) => Promise<void>;
  onAddArrears: () => void;
  onManageBills: () => void;
}

export function MobileMoneyBillsTab({
  bills,
  actors,
  hiddenSummary,
  hideAmounts,
  onPayBill,
  onEditBill,
  onToggleBillVisibility,
  onToggleHiddenMember,
  onAddArrears,
  onManageBills,
}: MobileMoneyBillsTabProps) {
  const [ownerFilter, setOwnerFilter] = useState<string>('FAMILY');
  const [selectedBill, setSelectedBill] = useState<TvBillItem | null>(null);
  const [showHiddenList, setShowHiddenList] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const members = actors.filter((a) => a.id !== 'FAMILY');
  const filtered = bills.filter((b) => {
    if (ownerFilter === 'ALL') return true;
    if (ownerFilter === 'FAMILY') return !b.holder_user_id;
    return b.holder_user_id === ownerFilter || b.executor_user_id === ownerFilter;
  });

  const unpaidTotal = filtered.filter((b) => !isBillPaid(b)).reduce((s, b) => s + b.amount, 0);
  const paidCount = filtered.filter(isBillPaid).length;

  return (
    <div className="flex flex-col gap-3">
      {/* Header Summary Card */}
      <section className="rounded-[20px] border border-[#e5ece8] bg-[#ffffff] p-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-bold text-[#111827]">Tagihan &amp; Cicilan</h2>
            <p className="mt-0.5 text-[11.5px] text-[#78716c]">
              {filtered.length} tagihan periode ini · {paidCount} sudah selesai
            </p>
          </div>
          <div className="rounded-full bg-[#e8f2ec] px-3 py-1 text-[11.5px] font-bold tabular-nums text-[#111827]">
            Belum: {formatIdr(unpaidTotal, hideAmounts)}
          </div>
        </div>

        {/* Owner Filter Chips */}
        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5">
          {[
            { id: 'FAMILY', label: 'Keluarga' },
            { id: 'ALL', label: 'Semua' },
            ...members.map((m) => ({
              id: m.id,
              label: formatActorDisplayName(m.name, m.member_label),
            })),
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setOwnerFilter(opt.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[11.5px] font-bold transition-colors ${
                ownerFilter === opt.id
                  ? 'bg-[#065f46] text-white'
                  : 'border border-[#e5ece8] bg-white text-[#57534e]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={onAddArrears}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 py-2 text-[12px] font-semibold text-red-700"
          >
            <Flame className="h-3.5 w-3.5" />
            + Catat Nunggak
          </button>
          <button
            type="button"
            onClick={onManageBills}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#e5ece8] bg-white py-2 text-[12px] font-semibold text-[#111827]"
          >
            <Plus className="h-3.5 w-3.5" />
            Kelola Tagihan
          </button>
        </div>

        {/* Hide-by-Member Toggle Strip */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-[#e5ece8] pt-2.5">
          <span className="text-[10.5px] font-semibold text-[#78716c]">Hide per member:</span>
          {members.map((m) => {
            const isHidden = (hiddenSummary?.hidden_member_ids ?? []).includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                disabled={togglingId === m.id}
                onClick={() => {
                  setTogglingId(m.id);
                  void onToggleHiddenMember(m.id).finally(() => setTogglingId(null));
                }}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition-colors ${
                  isHidden
                    ? 'bg-[#e5e7eb] text-[#374151]'
                    : 'border border-[#e5ece8] bg-white text-[#57534e]'
                }`}
              >
                {isHidden ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                {isHidden ? `${m.name} (Disembunyikan)` : m.name}
              </button>
            );
          })}
        </div>
      </section>

      {/* Bill Rows */}
      <div className="flex flex-col gap-2">
        {filtered.length === 0 ? (
          <div className="rounded-[20px] border border-[#e5ece8] bg-[#ffffff] p-6 text-center text-[12.5px] text-[#78716c]">
            Tidak ada tagihan aktif di filter ini.
          </div>
        ) : (
          filtered.map((bill) => {
            const paid = isBillPaid(bill);
            const partial = (bill.paid_amount ?? 0) > 0 && !paid;
            const overpaid = (bill.overpaid_amount ?? 0) > 0;
            const arrears = bill.bill_type === 'ARREARS';
            const badge = parseDueDateBadge(bill.due_date);

            return (
              <button
                key={bill.id}
                type="button"
                onClick={() => setSelectedBill(bill)}
                className="flex items-center gap-3 rounded-[18px] border border-[#e5ece8] bg-[#ffffff] p-3.5 text-left shadow-sm active:scale-[0.99]"
              >
                <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl bg-[#eef3f0]">
                  <span className="text-[14px] font-bold leading-none text-[#111827]">
                    {badge.day}
                  </span>
                  <span className="mt-0.5 text-[8.5px] font-bold text-[#78716c]">
                    {badge.month}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13.5px] font-bold text-[#111827]">
                    {bill.title}
                  </div>
                  <div className="mt-0.5 text-[11.5px] text-[#57534e]">
                    {partial
                      ? `Sisa ${formatIdr(bill.amount, hideAmounts)} dari ${formatIdr(bill.original_amount ?? bill.amount, hideAmounts)} (Bayar ${formatIdr(bill.paid_amount ?? 0, hideAmounts)})`
                      : overpaid
                        ? `${formatIdr(bill.paid_amount ?? bill.amount, hideAmounts)} (Lebih +${formatIdr(bill.overpaid_amount ?? 0, hideAmounts)})`
                        : formatIdr(bill.amount, hideAmounts)}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-[#78716c]">
                    {getBillOwnerText(bill)}
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-bold ${
                    paid && !overpaid
                      ? 'bg-emerald-100 text-emerald-700'
                      : overpaid || arrears
                        ? 'bg-red-100 text-red-700'
                        : partial
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[#e8f2ec] text-[#57534e]'
                  }`}
                >
                  {paid && overpaid
                    ? '• Lebih'
                    : paid
                      ? '• Selesai'
                      : partial
                        ? '• Sebagian'
                        : arrears
                          ? '• Nunggak'
                          : 'Belum'}
                </span>
              </button>
            );
          })
        )}
      </div>

      {/* Muted Gray Hidden Debts Summary (Detail View) */}
      {(hiddenSummary?.hidden_count ?? 0) > 0 && (
        <section className="rounded-[18px] border border-[#e5e7eb] bg-[#f3f4f6] p-3.5 text-[#6b7280]">
          <button
            type="button"
            onClick={() => setShowHiddenList((v) => !v)}
            className="flex w-full items-center justify-between gap-2 text-left"
          >
            <div className="flex items-center gap-2">
              <EyeOff className="h-4 w-4 shrink-0 text-[#9ca3af]" />
              <div>
                <div className="text-[12px] font-bold text-[#4b5563]">
                  Disembunyikan ({hiddenSummary!.hidden_count} item)
                </div>
                <div className="text-[11px] tabular-nums text-[#6b7280]">
                  Total tersembunyi: {formatIdr(hiddenSummary!.hidden_total, hideAmounts)}
                </div>
              </div>
            </div>
            {showHiddenList ? (
              <ChevronUp className="h-4 w-4 text-[#6b7280]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#6b7280]" />
            )}
          </button>

          {showHiddenList && (
            <div className="mt-3 flex flex-col gap-1.5 border-t border-[#e5e7eb] pt-2.5">
              {hiddenSummary!.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-white/75 px-3 py-2 text-[#6b7280]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12px] font-semibold text-[#4b5563]">
                      {item.title}
                    </div>
                    <div className="text-[10.5px] text-[#9ca3af]">
                      {formatIdr(item.amount, hideAmounts)} · PJ: {item.executor_label}
                      {item.hidden_by_member ? ' · Hide per member' : ''}
                    </div>
                  </div>
                  {item.is_hidden && (
                    <button
                      type="button"
                      disabled={togglingId === item.id}
                      onClick={() => {
                        setTogglingId(item.id);
                        void onToggleBillVisibility(item.id, false).finally(() => setTogglingId(null));
                      }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#d1d5db] bg-white px-2.5 py-1 text-[10.5px] font-semibold text-[#4b5563]"
                    >
                      <Eye className="h-3 w-3" />
                      Tampilkan
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Bottom Sheet: Schedule 1/N + Bayar / Edit */}
      {selectedBill && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 pb-5 sm:items-center"
          onClick={() => setSelectedBill(null)}
        >
          <div
            className="max-h-[82vh] w-full max-w-md overflow-y-auto rounded-[24px] border border-[#e5ece8] bg-[#f4f7f5] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-[16px] font-bold text-[#111827]">{selectedBill.title}</h3>
                <p className="mt-0.5 text-[11.5px] text-[#57534e]">
                  {selectedBill.schedule_rows.length > 1
                    ? `Jadwal Cicilan ${selectedBill.schedule_rows.filter((r) => r.is_paid).length}/${selectedBill.schedule_rows[0].tenor} selesai · Per bulan ${formatIdr(selectedBill.amount, hideAmounts)}`
                    : `Jatuh tempo ${selectedBill.due_date} · ${formatIdr(selectedBill.amount, hideAmounts)}`}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-[#065f46]">
                  {getBillOwnerText(selectedBill)}
                  {!selectedBill.holder_user_id &&
                  selectedBill.executor_label &&
                  selectedBill.executor_label !== 'Keluarga'
                    ? ' (Tagihan Keluarga)'
                    : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBill(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e5ece8] bg-white text-[#57534e]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {selectedBill.paid_amount && selectedBill.paid_amount > 0 ? (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11.5px] text-amber-900">
                Terbayar {formatIdr(selectedBill.paid_amount, hideAmounts)} dari rencana{' '}
                {formatIdr(selectedBill.original_amount ?? selectedBill.amount, hideAmounts)}
                {(selectedBill.overpaid_amount ?? 0) > 0
                  ? ` (Kelebihan +${formatIdr(selectedBill.overpaid_amount ?? 0, hideAmounts)})`
                  : ` (Sisa ${formatIdr(selectedBill.amount, hideAmounts)})`}
              </div>
            ) : null}

            <div className="mt-3 flex flex-col gap-2">
              {selectedBill.schedule_rows.map((row) => {
                const badge = parseDueDateBadge(row.due_date);
                return (
                  <div
                    key={`${row.index}-${row.period_key}`}
                    className="flex items-center gap-3 rounded-2xl border border-[#e5ece8] bg-white p-3"
                  >
                    <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl bg-[#eef3f0]">
                      <span className="text-[13px] font-bold leading-none text-[#111827]">
                        {badge.day}
                      </span>
                      <span className="mt-0.5 text-[8px] font-bold text-[#78716c]">
                        {badge.month}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[12.5px] font-bold text-[#111827]">
                        {row.tenor > 1 ? `Cicilan ${row.index}/${row.tenor}` : `Periode ${row.period_key}`}
                      </div>
                      <div className="text-[11px] tabular-nums text-[#57534e]">
                        {formatIdr(row.amount, hideAmounts)} · {row.due_date}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                        row.is_paid
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-[#e8f2ec] text-[#57534e]'
                      }`}
                    >
                      {row.is_paid && <CheckCircle2 className="h-3 w-3" />}
                      {row.is_paid ? 'Selesai' : 'Belum'}
                    </span>
                  </div>
                );
              })}
            </div>

            {!isBillPaid(selectedBill) && (
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={togglingId === selectedBill.id}
                  onClick={() => {
                    const id = selectedBill.id;
                    setTogglingId(id);
                    setSelectedBill(null);
                    void onToggleBillVisibility(id, true).finally(() => setTogglingId(null));
                  }}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#d1d5db] bg-[#f3f4f6] px-3 py-2.5 text-[12px] font-semibold text-[#4b5563]"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  Hide
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const b = selectedBill;
                    setSelectedBill(null);
                    onEditBill(b);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#e5ece8] bg-white px-4 py-2.5 text-[12.5px] font-semibold text-[#111827]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const b = selectedBill;
                    setSelectedBill(null);
                    onPayBill(b);
                  }}
                  className="flex-1 rounded-xl bg-[#065f46] py-2.5 text-[13px] font-semibold text-white"
                >
                  Bayar Sekarang
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
