import { useEffect, useState } from 'react';
import { Flame, X } from 'lucide-react';
import { moneyApi } from '~/modules/glow/api';
import type { ActiveBillOrInstallment, CoaOption } from '../../types';
import { idr, parseIdrInt } from './format';

interface PaymentModalProps {
  item: ActiveBillOrInstallment | null;
  onClose: () => void;
  assetCoas: CoaOption[];
  expenseCoas?: CoaOption[];
  activePeriodKey?: string;
  recordedBy: 'Suami' | 'Istri';
  onPaid: () => void;
}

function getNextPeriodKey(periodKey: string): string {
  const [yStr, mStr] = periodKey.split('-');
  let year = Number(yStr) || new Date().getFullYear();
  let month = (Number(mStr) || new Date().getMonth() + 1) + 1;
  if (month > 12) {
    month = 1;
    year += 1;
  }
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function PaymentModal({
  item,
  onClose,
  assetCoas,
  expenseCoas = [],
  activePeriodKey,
  recordedBy,
  onPaid,
}: PaymentModalProps) {
  const todayIso = new Date().toISOString().slice(0, 10);

  const [amountInput, setAmountInput] = useState(item ? String(item.amount) : '');
  const [principalInput, setPrincipalInput] = useState(
    item?.principal_per_month != null ? String(item.principal_per_month) : '',
  );
  const [interestInput, setInterestInput] = useState(
    item?.interest_per_month != null ? String(item.interest_per_month) : '',
  );
  const [sourceCoaId, setSourceCoaId] = useState(assetCoas[0]?.id ?? 'coa_01');
  const [paidDate, setPaidDate] = useState(todayIso);
  const [feeInput, setFeeInput] = useState('');
  const [feePaidFrom, setFeePaidFrom] = useState<'LIMIT' | 'BANK'>('LIMIT');
  const budgetSources = expenseCoas.filter(
    (c) => !c.is_parent && (c.effective_budget ?? c.monthly_budget ?? 0) > 0,
  );
  const currentCycleKey = activePeriodKey || item?.period_key || todayIso.slice(0, 7);
  const nextCycleKey = getNextPeriodKey(currentCycleKey);
  const [useGaliLobang, setUseGaliLobang] = useState(false);
  const [galiSourceCoaId, setGaliSourceCoaId] = useState(budgetSources[0]?.id ?? '');
  const [galiTargetPeriod, setGaliTargetPeriod] = useState(nextCycleKey);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!item) return;
    setAmountInput(String(item.amount ?? ''));
    setPrincipalInput(item.principal_per_month != null ? String(item.principal_per_month) : '');
    setInterestInput(item.interest_per_month != null ? String(item.interest_per_month) : '');
    setErrorMsg(null);
  }, [item]);

  if (!item) return null;

  const isCreditCard = sourceCoaId === 'coa_08';
  const isExternalInstallment =
    item.kind === 'INSTALLMENT' && item.installment_kind !== 'INTERNAL_DEBT';
  const needsSplitInput =
    isExternalInstallment &&
    item.principal_per_month == null &&
    item.interest_per_month == null;
  const parsedPrincipal = parseIdrInt(principalInput);
  const parsedInterest = parseIdrInt(interestInput);
  const hasSplitValues = principalInput.trim() !== '' || interestInput.trim() !== '';
  const parsedAmount =
    isExternalInstallment && hasSplitValues
      ? parsedPrincipal + parsedInterest
      : parseIdrInt(amountInput) || item.amount;
  const parsedFee = isCreditCard ? parseIdrInt(feeInput) : 0;
  const selectedAsset = !isCreditCard ? assetCoas.find((c) => c.id === sourceCoaId) : undefined;
  const selectedAssetBalance = selectedAsset?.balance;
  const insufficientSourceBalance =
    !isCreditCard && selectedAssetBalance !== undefined && selectedAssetBalance < parsedAmount;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedAmount <= 0) return;
    if (needsSplitInput && principalInput.trim() === '') {
      setErrorMsg('Rincian pokok dan bunga wajib diisi sebelum membayar.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    const paymentType = isCreditCard
      ? 'CC_ROLLOVER'
      : item.payment_type ?? (item.kind === 'INSTALLMENT' ? 'DEBT_INSTALLMENT' : 'BILL_PAYMENT');

    const res = await moneyApi.payBill({
      bill_or_installment_id: item.id,
      type: paymentType,
      period_key: item.period_key,
      amount: parsedAmount,
      ...(isExternalInstallment && hasSplitValues
        ? { principal_amount: parsedPrincipal, interest_amount: parsedInterest }
        : {}),
      source_coa_id: sourceCoaId,
      fee_amount: parsedFee,
      fee_paid_from: feePaidFrom,
      paid_date: paidDate,
      description: item.title,
      recorded_by: recordedBy,
      ...(item.kind === 'BILL' && useGaliLobang && galiSourceCoaId
        ? {
            gali_lobang: {
              source_coa_id: galiSourceCoaId,
              target_period_key: galiTargetPeriod,
            },
          }
        : {}),
    });

    setSubmitting(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    onPaid();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#281c1d]/35 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md rounded-[24px] border border-[#e5ded6] bg-[#faf8f5] p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-semibold text-[#2b1e20]">Konfirmasi Pembayaran</h3>
            <p className="mt-0.5 text-[12px] text-[#6c625f]">{item.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e3dcd5] bg-white text-[#6c625f] hover:bg-[#efeae4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="mt-4 flex flex-col gap-3">
          {errorMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
              {errorMsg}
            </div>
          )}

          {isExternalInstallment && (
            <div className="rounded-2xl border border-[#e5ded6] bg-white p-3">
              <p className="text-[11.5px] font-semibold text-[#2b1e20]">
                Rincian Pokok &amp; Bunga Cicilan
              </p>
              {needsSplitInput && (
                <p className="mt-0.5 text-[11px] text-amber-700">
                  Belum diisi. Masukkan nominal pokok &amp; bunga (tidak otomatis dianggap pokok semua).
                </p>
              )}
              <div className="mt-2 grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1 text-[11px] font-medium text-[#4a413e]">
                  Pokok (Rp)
                  <input
                    type="text"
                    value={principalInput}
                    onChange={(e) => {
                      setPrincipalInput(e.target.value);
                      const sum = parseIdrInt(e.target.value) + parseIdrInt(interestInput);
                      if (sum > 0) setAmountInput(String(sum));
                    }}
                    placeholder="mis. 300000"
                    required={needsSplitInput}
                    className="rounded-xl border border-[#dfd7cf] bg-[#faf8f5] px-2.5 py-1.5 text-[12px] tabular-nums text-[#2b1e20] outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-medium text-[#4a413e]">
                  Bunga / Admin (Rp)
                  <input
                    type="text"
                    value={interestInput}
                    onChange={(e) => {
                      setInterestInput(e.target.value);
                      const sum = parseIdrInt(principalInput) + parseIdrInt(e.target.value);
                      if (sum > 0) setAmountInput(String(sum));
                    }}
                    placeholder="mis. 72133"
                    required={needsSplitInput}
                    className="rounded-xl border border-[#dfd7cf] bg-[#faf8f5] px-2.5 py-1.5 text-[12px] tabular-nums text-[#2b1e20] outline-none"
                  />
                </label>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
              Nominal (Rp)
              <input
                type="text"
                value={isExternalInstallment && hasSplitValues ? String(parsedAmount) : amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                required
                className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
              Tanggal Bayar
              <input
                type="date"
                value={paidDate}
                onChange={(e) => setPaidDate(e.target.value)}
                className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-2 text-[12.5px] text-[#2b1e20] outline-none"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
            Sumber Dana
            <select
              value={sourceCoaId}
              onChange={(e) => setSourceCoaId(e.target.value)}
              className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none"
            >
              {assetCoas.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {c.balance !== undefined ? ` (Saldo: ${idr(c.balance)})` : ''}
                </option>
              ))}
              <option value="coa_08">Kartu Kredit (Uang Panas)</option>
            </select>
            {insufficientSourceBalance && (
              <span className="text-[11px] font-medium text-red-700">
                Saldo rekening sumber tidak mencukupi (tersedia {idr(selectedAssetBalance ?? 0)}).
              </span>
            )}
          </label>

          {isCreditCard && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3">
              <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-amber-950">
                <Flame className="h-3.5 w-3.5 text-amber-600" />
                Rollover via Kartu Kredit (Uang Panas)
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1 text-[11px] font-medium text-amber-900">
                  Biaya Admin / Fee (Rp)
                  <input
                    type="text"
                    value={feeInput}
                    onChange={(e) => setFeeInput(e.target.value)}
                    placeholder="0"
                    className="rounded-xl border border-amber-200 bg-white px-2.5 py-1.5 text-[12px] tabular-nums text-[#2b1e20] outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-medium text-amber-900">
                  Fee Dibayar Dari
                  <select
                    value={feePaidFrom}
                    onChange={(e) => setFeePaidFrom(e.target.value as 'LIMIT' | 'BANK')}
                    className="rounded-xl border border-amber-200 bg-white px-2 py-1.5 text-[12px] text-[#2b1e20] outline-none"
                  >
                    <option value="LIMIT">Limit CC</option>
                    <option value="BANK">Bank Payroll</option>
                  </select>
                </label>
              </div>
            </div>
          )}

          {budgetSources.length > 0 && (
            <div className="rounded-2xl border border-[#e5ded6] bg-white p-3">
              <label className="flex cursor-pointer items-center gap-2 text-[12px] font-semibold text-[#2b1e20]">
                <input
                  type="checkbox"
                  checked={useGaliLobang}
                  onChange={(e) => setUseGaliLobang(e.target.checked)}
                  className="h-4 w-4 accent-[#9a3412]"
                />
                Gali Lobang Tutup Lobang (Potong Jatah Anggaran)
              </label>
              {useGaliLobang && (
                <div className="mt-2.5 flex flex-col gap-2">
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1 text-[11px] font-medium text-[#4a413e]">
                      Pinjam dari Anggaran
                      <select
                        value={galiSourceCoaId}
                        onChange={(e) => setGaliSourceCoaId(e.target.value)}
                        className="rounded-xl border border-[#dfd7cf] bg-[#faf8f5] px-2 py-1.5 text-[12px] text-[#2b1e20] outline-none"
                      >
                        {budgetSources.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({idr(c.effective_budget ?? c.monthly_budget ?? 0)})
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1 text-[11px] font-medium text-[#4a413e]">
                      Potong di Siklus
                      <select
                        value={galiTargetPeriod}
                        onChange={(e) => setGaliTargetPeriod(e.target.value)}
                        className="rounded-xl border border-[#dfd7cf] bg-[#faf8f5] px-2 py-1.5 text-[12px] text-[#2b1e20] outline-none"
                      >
                        <option value={nextCycleKey}>Siklus Depan ({nextCycleKey})</option>
                        <option value={currentCycleKey}>Siklus Ini ({currentCycleKey})</option>
                      </select>
                    </label>
                  </div>
                  <p className="text-[11px] text-[#9a3412]">
                    Jatah{' '}
                    <strong>
                      {budgetSources.find((c) => c.id === galiSourceCoaId)?.name ?? 'anggaran'}
                    </strong>{' '}
                    siklus <strong>{galiTargetPeriod}</strong> akan otomatis berkurang{' '}
                    <strong>{idr(parsedAmount)}</strong>.
                  </p>
                </div>
              )}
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
              disabled={
                submitting ||
                parsedAmount <= 0 ||
                insufficientSourceBalance ||
                (needsSplitInput && principalInput.trim() === '')
              }
              className="rounded-xl bg-[#281c1d] px-5 py-2 text-[12.5px] font-semibold text-[#fffcfa] disabled:opacity-50"
            >
              {submitting ? 'Memproses...' : `Bayar ${idr(parsedAmount)}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
