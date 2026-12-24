import { useState } from 'react';
import { X } from 'lucide-react';
import { moneyApi } from '~/modules/glow/api';
import type { ActiveBillOrInstallment, CoaOption } from '../../types';
import { idr, parseIdrInt } from './format';

function addMonthsPeriod(startPeriod: string, offset: number): string {
  const [yStr, mStr] = startPeriod.split('-');
  const totalMonths = Number(yStr) * 12 + (Number(mStr) - 1) + offset;
  const year = Math.floor(totalMonths / 12);
  const month = (totalMonths % 12) + 1;
  return `${year}-${String(month).padStart(2, '0')}`;
}

function diffMonthsInclusive(startPeriod: string, endPeriod: string): number {
  const [sy, sm] = startPeriod.split('-').map(Number);
  const [ey, em] = endPeriod.split('-').map(Number);
  return Math.max(1, (ey - sy) * 12 + (em - sm) + 1);
}

interface EditBillModalProps {
  item: ActiveBillOrInstallment | null;
  onClose: () => void;
  expenseCoas: CoaOption[];
  onSaved: () => void;
}

export function EditBillModal({
  item,
  onClose,
  expenseCoas,
  onSaved,
}: EditBillModalProps) {
  const cleanTitle = item?.title.replace(/\s*\(\d+\/\d+\)$/, '') ?? '';
  const [title, setTitle] = useState(cleanTitle);
  const [amountInput, setAmountInput] = useState(item ? String(item.amount) : '');
  const [principalInput, setPrincipalInput] = useState(
    item?.principal_per_month != null ? String(item.principal_per_month) : '',
  );
  const [interestInput, setInterestInput] = useState(
    item?.interest_per_month != null ? String(item.interest_per_month) : '',
  );
  const [dueDate, setDueDate] = useState(item?.due_date ?? '');
  const [startPeriod, setStartPeriod] = useState(item?.start_period ?? item?.period_key ?? '');
  const [remainingMonths, setRemainingMonths] = useState(item?.tenor ?? 1);
  const [endPeriod, setEndPeriod] = useState(
    item?.end_period ??
      addMonthsPeriod(item?.start_period ?? item?.period_key ?? '2026-12', (item?.tenor ?? 1) - 1),
  );
  const [dueDay, setDueDay] = useState(item?.due_day ?? 28);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!item) return null;

  const isInstallment = item.kind === 'INSTALLMENT';
  const parsedPrincipal = parseIdrInt(principalInput);
  const parsedInterest = parseIdrInt(interestInput);
  const hasSplitInput = principalInput.trim() !== '' || interestInput.trim() !== '';
  const parsedAmount = hasSplitInput ? parsedPrincipal + parsedInterest : parseIdrInt(amountInput);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || parsedAmount <= 0) return;

    setSaving(true);
    setErrorMsg(null);
    const targetId = item.loan_journal_id ?? item.id;

    const res = isInstallment
      ? await moneyApi.updateBill(targetId, {
          title: title.trim(),
          monthly_amount: parsedAmount,
          ...(hasSplitInput
            ? { principal_per_month: parsedPrincipal, interest_per_month: parsedInterest }
            : {}),
          remaining_months: remainingMonths,
          start_period: startPeriod,
          end_period: endPeriod,
          due_day: dueDay,
        })
      : await moneyApi.updateBill(targetId, {
          title: title.trim(),
          amount: parsedAmount,
          due_date: dueDate,
        });

    setSaving(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#281c1d]/35 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md rounded-[24px] border border-[#e5ded6] bg-[#faf8f5] p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-semibold text-[#2b1e20]">
              {isInstallment ? 'Edit Cicilan' : 'Edit Tagihan'}
            </h3>
            <p className="mt-0.5 text-[11.5px] text-[#8b817c]">
              {isInstallment
                ? 'Ubah nominal atau bulan cicilan — jadwal otomatis menyesuaikan.'
                : 'Ubah detail tagihan rutin.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e3dcd5] bg-white text-[#6c625f] hover:bg-[#efeae4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
          {errorMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
              {errorMsg}
            </div>
          )}

          <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
            Nama
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none focus:border-[#281c1d]"
            />
          </label>

          {isInstallment ? (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Pokok / Bulan (Rp)
                  <input
                    type="text"
                    value={principalInput}
                    onChange={(e) => {
                      setPrincipalInput(e.target.value);
                      const sum = parseIdrInt(e.target.value) + parseIdrInt(interestInput);
                      if (sum > 0) setAmountInput(String(sum));
                    }}
                    placeholder="mis. 300000"
                    className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Bunga / Bulan (Rp)
                  <input
                    type="text"
                    value={interestInput}
                    onChange={(e) => {
                      setInterestInput(e.target.value);
                      const sum = parseIdrInt(principalInput) + parseIdrInt(e.target.value);
                      if (sum > 0) setAmountInput(String(sum));
                    }}
                    placeholder="mis. 72133"
                    className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Cicilan / Bulan (Rp)
                  <input
                    type="text"
                    value={hasSplitInput ? String(parsedAmount) : amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    disabled={hasSplitInput}
                    required
                    className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d] disabled:bg-[#f3efe9]"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Sisa Tenor (Bulan)
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={remainingMonths}
                    onChange={(e) => {
                      const m = Math.max(1, Number(e.target.value) || 1);
                      setRemainingMonths(m);
                      setEndPeriod(addMonthsPeriod(startPeriod, m - 1));
                    }}
                    className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] tabular-nums text-[#2b1e20] outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Mulai Bulan
                  <input
                    type="month"
                    value={startPeriod}
                    onChange={(e) => {
                      const sp = e.target.value;
                      setStartPeriod(sp);
                      setEndPeriod(addMonthsPeriod(sp, remainingMonths - 1));
                    }}
                    className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-2 text-[12px] text-[#2b1e20] outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Sampai Bulan
                  <input
                    type="month"
                    value={endPeriod}
                    onChange={(e) => {
                      const ep = e.target.value;
                      setEndPeriod(ep);
                      setRemainingMonths(diffMonthsInclusive(startPeriod, ep));
                    }}
                    className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-2 text-[12px] text-[#2b1e20] outline-none"
                  />
                </label>
              </div>

              {parsedAmount > 0 && (
                <p className="rounded-xl bg-[#efeae4] px-3 py-2 text-[11.5px] text-[#4a413e]">
                  Total disesuaikan:{' '}
                  <strong>
                    {idr(parsedAmount * remainingMonths)} ({remainingMonths} bulan)
                  </strong>
                </p>
              )}

              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                Tgl Jatuh Tempo (tiap bulan)
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={dueDay}
                  onChange={(e) => setDueDay(Math.min(31, Math.max(1, Number(e.target.value) || 1)))}
                  className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12px] tabular-nums text-[#2b1e20] outline-none"
                />
              </label>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                Nominal (Rp)
                <input
                  type="text"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  required
                  className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] tabular-nums text-[#2b1e20] outline-none"
                />
              </label>
              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                Jatuh Tempo
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-2 text-[12px] text-[#2b1e20] outline-none"
                />
              </label>
            </div>
          )}

          <div className="mt-1 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-[12.5px] font-medium text-[#6c625f] hover:bg-[#efeae4]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || parsedAmount <= 0}
              className="rounded-xl bg-[#281c1d] px-5 py-2 text-[12.5px] font-semibold text-[#fffcfa] disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
