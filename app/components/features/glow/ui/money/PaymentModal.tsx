import { useState } from 'react';
import { Flame, X } from 'lucide-react';
import { moneyApi } from '~/modules/glow/api';
import type { ActiveBillOrInstallment, CoaOption } from '../../types';
import { idr, parseIdrInt } from './format';

interface PaymentModalProps {
  item: ActiveBillOrInstallment | null;
  onClose: () => void;
  assetCoas: CoaOption[];
  recordedBy: 'Suami' | 'Istri';
  onPaid: () => void;
}

export function PaymentModal({
  item,
  onClose,
  assetCoas,
  recordedBy,
  onPaid,
}: PaymentModalProps) {
  const todayIso = new Date().toISOString().slice(0, 10);

  const [amountInput, setAmountInput] = useState(item ? String(item.amount) : '');
  const [sourceCoaId, setSourceCoaId] = useState(assetCoas[0]?.id ?? 'coa_01');
  const [paidDate, setPaidDate] = useState(todayIso);
  const [feeInput, setFeeInput] = useState('');
  const [feePaidFrom, setFeePaidFrom] = useState<'LIMIT' | 'BANK'>('LIMIT');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!item) return null;

  const isCreditCard = sourceCoaId === 'coa_08';
  const parsedAmount = parseIdrInt(amountInput) || item.amount;
  const parsedFee = isCreditCard ? parseIdrInt(feeInput) : 0;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedAmount <= 0) return;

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
      source_coa_id: sourceCoaId,
      fee_amount: parsedFee,
      fee_paid_from: feePaidFrom,
      paid_date: paidDate,
      description: item.title,
      recorded_by: recordedBy,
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

          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
              Nominal (Rp)
              <input
                type="text"
                value={amountInput}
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
                </option>
              ))}
              <option value="coa_08">Kartu Kredit (Uang Panas)</option>
            </select>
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
              disabled={submitting || parsedAmount <= 0}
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
