import { useEffect, useMemo, useState } from 'react';
import { Search, Tag, X } from 'lucide-react';
import { moneyApi } from '~/modules/glow/api';
import type { CoaOption } from '../../types';
import { idr, parseIdrInt } from './format';

interface QuickRecordModalProps {
  open: boolean;
  onClose: () => void;
  defaultDate: string;
  assetCoas: CoaOption[];
  expenseCoas: CoaOption[];
  incomeCoas: CoaOption[];
  scopeMode: 'family' | 'person';
  recordedBy: 'Suami' | 'Istri';
  initialTab?: TabMode;
  onSaved: () => void;
}

type TabMode = 'expense' | 'income' | 'transfer';

export function QuickRecordModal({
  open,
  onClose,
  defaultDate,
  assetCoas,
  expenseCoas,
  incomeCoas,
  scopeMode,
  recordedBy,
  initialTab,
  onSaved,
}: QuickRecordModalProps) {
  const [tab, setTab] = useState<TabMode>(initialTab ?? 'expense');
  useEffect(() => {
    if (open && initialTab) {
      setTab(initialTab);
    }
  }, [open, initialTab]);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Expense
  const [amountInput, setAmountInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [dateInput, setDateInput] = useState(defaultDate);
  const [hasPromo, setHasPromo] = useState(false);
  const [discountInput, setDiscountInput] = useState('');
  const [walletCoaId, setWalletCoaId] = useState(assetCoas[0]?.id ?? 'coa_01');
  const [expenseCoaId, setExpenseCoaId] = useState(
    expenseCoas.find((c) => c.id !== 'coa_12' && c.id !== 'coa_19')?.id ?? 'coa_05',
  );
  const [catQuery, setCatQuery] = useState('');

  // Income
  const [incomeCoaId, setIncomeCoaId] = useState(incomeCoas[0]?.id ?? 'coa_03');

  // Transfer
  const [toCoaId, setToCoaId] = useState(assetCoas[1]?.id ?? assetCoas[0]?.id ?? 'coa_06');

  const filteredExpenseCoas = useMemo(() => {
    const q = catQuery.trim().toLowerCase();
    return expenseCoas
      .filter((c) => c.id !== 'coa_12' && c.id !== 'coa_19')
      .filter((c) => !q || c.name.toLowerCase().includes(q) || (c.parent_name ?? '').toLowerCase().includes(q));
  }, [expenseCoas, catQuery]);

  if (!open) return null;

  const parsedAmount = parseIdrInt(amountInput);
  const parsedDiscount = hasPromo ? parseIdrInt(discountInput) : 0;
  const sourceAsset = assetCoas.find((c) => c.id === walletCoaId);
  const transferInsufficient =
    tab === 'transfer' &&
    sourceAsset?.balance !== undefined &&
    parsedAmount > 0 &&
    sourceAsset.balance < parsedAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedAmount <= 0 || saving) return;
    setErrorMsg(null);
    setSaving(true);

    try {
      if (tab === 'expense') {
        const res = await moneyApi.createExpense({
          coa_id: expenseCoaId,
          wallet_coa_id: walletCoaId,
          gross_amount: parsedAmount,
          discount_amount: Math.min(parsedDiscount, parsedAmount),
          expense_date: dateInput,
          note: noteInput.trim() || undefined,
          recorded_by: recordedBy,
        });
        if (res.error) {
          setErrorMsg(res.error);
          return;
        }
      } else if (tab === 'income') {
        const res = await moneyApi.createIncome({
          coa_id: incomeCoaId,
          wallet_coa_id: walletCoaId,
          amount: parsedAmount,
          income_date: dateInput,
          note: noteInput.trim() || undefined,
          recorded_by: recordedBy,
        });
        if (res.error) {
          setErrorMsg(res.error);
          return;
        }
      } else {
        if (walletCoaId === toCoaId) {
          setErrorMsg('Rekening asal dan tujuan harus berbeda.');
          return;
        }
        const res = await moneyApi.transferSavings({
          from_coa_id: walletCoaId,
          to_coa_id: toCoaId,
          amount: parsedAmount,
          journal_date: dateInput,
          description: noteInput.trim() || undefined,
          recorded_by: recordedBy,
        });
        if (res.error) {
          setErrorMsg(res.error);
          return;
        }
      }

      setAmountInput('');
      setNoteInput('');
      setDiscountInput('');
      setHasPromo(false);
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const renderExpensePills = (items: CoaOption[]) => (
    <div className="flex flex-wrap gap-1.5">
      {items.map((c) => {
        const active = expenseCoaId === c.id;
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => setExpenseCoaId(c.id)}
            className={`rounded-full px-3 py-1.5 text-[12px] font-medium transition-all ${
              active
                ? 'bg-[#281c1d] text-[#fffcfa]'
                : 'border border-[#e3dcd5] bg-white text-[#4a413e] hover:bg-[#efeae4]'
            }`}
          >
            {c.parent_name ? `${c.parent_name} · ${c.name}` : c.name}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[#281c1d]/40 sm:items-center sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] border border-[#e5ded6] bg-[#faf8f5] shadow-2xl sm:rounded-[28px]">
        <div className="flex items-center justify-between border-b border-[#e5ded6] bg-white px-5 py-4">
          <h2 className="text-[16px] font-semibold text-[#2b1e20]">Catat Transaksi</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal catat"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e3dcd5] text-[#6c625f] hover:bg-[#efeae4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5 bg-[#f2ede7] p-2">
          {(
            [
              { id: 'expense', label: 'Uang Keluar' },
              { id: 'income', label: 'Uang Masuk' },
              { id: 'transfer', label: 'Pindah Uang' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setErrorMsg(null);
              }}
              className={`rounded-xl py-2 text-[12.5px] font-semibold transition-all ${
                tab === t.id ? 'bg-[#281c1d] text-white shadow-sm' : 'text-[#6c625f] hover:text-[#2b1e20]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-3 overflow-y-auto p-5">
          {errorMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
              {errorMsg}
            </div>
          )}

          <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
            Berapa jumlahnya? (Rp)
            <input
              type="text"
              inputMode="numeric"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="mis. 150000"
              required
              autoFocus
              className="rounded-xl border border-[#dfd7cf] bg-white px-3.5 py-2.5 text-[16px] font-semibold tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
            />
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
              {tab === 'income' ? 'Masuk ke rekening' : 'Dari rekening'}
              <select
                value={walletCoaId}
                onChange={(e) => setWalletCoaId(e.target.value)}
                className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none"
              >
                {assetCoas.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                    {c.balance !== undefined ? ` (${idr(c.balance)})` : ''}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
              Tanggal
              <input
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                required
                className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none"
              />
            </label>
          </div>

          {transferInsufficient && (
            <p className="text-[12px] font-medium text-red-700">
              Saldo rekening asal tidak mencukupi (tersedia {idr(sourceAsset?.balance ?? 0)}).
            </p>
          )}

          {tab === 'transfer' && (
            <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
              Pindah ke rekening / kantong
              <select
                value={toCoaId}
                onChange={(e) => setToCoaId(e.target.value)}
                className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none"
              >
                {assetCoas.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          {tab === 'income' && (
            <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
              Sumber pemasukan
              <select
                value={incomeCoaId}
                onChange={(e) => setIncomeCoaId(e.target.value)}
                className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none"
              >
                {incomeCoas.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          {tab === 'expense' && (
            <>
              <div className="space-y-2 rounded-2xl border border-[#e5ded6] bg-white p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[#2b1e20]">Untuk apa?</span>
                  <div className="relative flex-1 max-w-[180px]">
                    <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#8b817c]" />
                    <input
                      type="text"
                      value={catQuery}
                      onChange={(e) => setCatQuery(e.target.value)}
                      placeholder="Cari kategori..."
                      className="w-full rounded-full border border-[#e3dcd5] bg-[#faf8f5] py-1 pl-7 pr-2.5 text-[11.5px] text-[#2b1e20] outline-none"
                    />
                  </div>
                </div>

                {scopeMode === 'person' ? (
                  <div className="space-y-2">
                    {filteredExpenseCoas.some((c) => !c.is_family_budget) && (
                      <div>
                        <p className="mb-1 text-[10.5px] font-semibold uppercase tracking-wide text-[#8b817c]">
                          Kategori Pribadi
                        </p>
                        {renderExpensePills(filteredExpenseCoas.filter((c) => !c.is_family_budget))}
                      </div>
                    )}
                    {filteredExpenseCoas.some((c) => c.is_family_budget) && (
                      <div>
                        <p className="mb-1 text-[10.5px] font-semibold uppercase tracking-wide text-[#8b817c]">
                          Kategori Bersama
                        </p>
                        {renderExpensePills(filteredExpenseCoas.filter((c) => c.is_family_budget))}
                      </div>
                    )}
                  </div>
                ) : (
                  renderExpensePills(filteredExpenseCoas)
                )}
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setHasPromo((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#6c625f] hover:text-[#2b1e20]"
                >
                  <Tag className="h-3.5 w-3.5" />
                  {hasPromo ? 'Tutup diskon/promo' : 'Ada diskon / promo?'}
                </button>
              </div>

              {hasPromo && (
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Nominal Diskon / Promo (Rp)
                  <input
                    type="text"
                    inputMode="numeric"
                    value={discountInput}
                    onChange={(e) => setDiscountInput(e.target.value)}
                    placeholder="mis. 50000"
                    className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] tabular-nums text-[#2b1e20] outline-none"
                  />
                </label>
              )}
            </>
          )}

          <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
            Catatan (opsional)
            <input
              type="text"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="mis. Beli beras 5kg"
              className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none"
            />
          </label>

          <button
            type="submit"
            disabled={saving || parsedAmount <= 0 || transferInsufficient}
            className="w-full rounded-2xl bg-[#281c1d] py-3 text-[14px] font-semibold text-white hover:opacity-95 disabled:opacity-50"
          >
            {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </form>
      </div>
    </div>
  );
}
