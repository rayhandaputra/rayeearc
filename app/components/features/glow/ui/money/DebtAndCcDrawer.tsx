import { useState } from 'react';
import { ArrowRightLeft, CreditCard, PiggyBank, X } from 'lucide-react';
import { moneyApi } from '~/modules/glow/api';
import type { CoaOption, HotMoneySummary } from '../../types';
import { idr, parseIdrInt } from './format';

interface DebtAndCcDrawerProps {
  open: boolean;
  onClose: () => void;
  assetCoas: CoaOption[];
  hotMoney: HotMoneySummary;
  savingsBalance: number;
  recordedBy: 'Suami' | 'Istri';
  onChanged: () => void;
}

export function DebtAndCcDrawer({
  open,
  onClose,
  assetCoas,
  hotMoney,
  savingsBalance,
  recordedBy,
  onChanged,
}: DebtAndCcDrawerProps) {
  const [tab, setTab] = useState<'transfer' | 'loan' | 'cc'>('transfer');
  const todayIso = new Date().toISOString().slice(0, 10);

  // Transfer savings state
  const [fromCoaId, setFromCoaId] = useState(assetCoas[0]?.id ?? 'coa_01');
  const [toCoaId, setToCoaId] = useState(
    assetCoas.find((c) => c.id === 'coa_06')?.id ?? assetCoas[1]?.id ?? 'coa_06',
  );
  const [transferAmount, setTransferAmount] = useState('');
  const [transferDate, setTransferDate] = useState(todayIso);
  const [transferNote, setTransferNote] = useState('');
  const [isInternalAllowance, setIsInternalAllowance] = useState(false);

  // Borrow from savings state
  const [loanTitle, setLoanTitle] = useState('');
  const [loanAmount, setLoanAmount] = useState('');
  const [loanTenor, setLoanTenor] = useState(3);
  const [loanDate, setLoanDate] = useState(todayIso);
  const [targetCoaId, setTargetCoaId] = useState(assetCoas[0]?.id ?? 'coa_01');

  // CC Rollover state
  const [principal, setPrincipal] = useState('');
  const [fee, setFee] = useState('');
  const [feePaidFrom, setFeePaidFrom] = useState<'LIMIT' | 'BANK'>('LIMIT');
  const [walletCoaId, setWalletCoaId] = useState(assetCoas[0]?.id ?? 'coa_01');
  const [rolloverDate, setRolloverDate] = useState(todayIso);
  const [ccNote, setCcNote] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const parsedLoanAmount = parseIdrInt(loanAmount);
  const perMonthPreview = parsedLoanAmount > 0 ? Math.ceil(parsedLoanAmount / loanTenor) : 0;

  const parsedPrincipal = parseIdrInt(principal);
  const parsedFee = parseIdrInt(fee);
  const ccLimitNeeded = parsedPrincipal + (feePaidFrom === 'LIMIT' ? parsedFee : 0);
  const overLimit = ccLimitNeeded > hotMoney.available_limit;

  const parsedTransfer = parseIdrInt(transferAmount);

  const handleTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedTransfer <= 0 || fromCoaId === toCoaId) return;
    setSubmitting(true);
    setErrorMsg(null);
    const res = isInternalAllowance
      ? await moneyApi.transferInternalAllowance({
          from_coa_id: fromCoaId,
          to_coa_id: toCoaId,
          amount: parsedTransfer,
          journal_date: transferDate,
          description: transferNote.trim() || undefined,
        })
      : await moneyApi.transferSavings({
          from_coa_id: fromCoaId,
          to_coa_id: toCoaId,
          amount: parsedTransfer,
          journal_date: transferDate,
          description: transferNote.trim() || undefined,
          recorded_by: recordedBy,
        });
    setSubmitting(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setTransferAmount('');
    setTransferNote('');
    onChanged();
    onClose();
  };

  const handleBorrowSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loanTitle.trim() || parsedLoanAmount <= 0) return;
    setSubmitting(true);
    setErrorMsg(null);
    const res = await moneyApi.borrowFromSavings({
      title: loanTitle.trim(),
      amount: parsedLoanAmount,
      tenor: loanTenor,
      loan_date: loanDate,
      target_coa_id: targetCoaId,
      recorded_by: recordedBy,
    });
    setSubmitting(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setLoanTitle('');
    setLoanAmount('');
    onChanged();
    onClose();
  };

  const handleCcSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedPrincipal <= 0 || overLimit) return;
    setSubmitting(true);
    setErrorMsg(null);
    const res = await moneyApi.executeCcRollover({
      principal_amount: parsedPrincipal,
      fee_amount: parsedFee,
      fee_paid_from: feePaidFrom,
      wallet_coa_id: walletCoaId,
      rollover_date: rolloverDate,
      note: ccNote.trim() || undefined,
      recorded_by: recordedBy,
    });
    setSubmitting(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setPrincipal('');
    setFee('');
    setCcNote('');
    onChanged();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#281c1d]/30 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-md flex-col border-l border-[#e5ded6] bg-[#faf8f5] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e5ded6] px-5 py-4">
          <div>
            <h3 className="text-[16px] font-semibold text-[#2b1e20]">
              Pindah Saldo &amp; Kartu
            </h3>
            <p className="text-[11.5px] text-[#8b817c]">
              Pindah saldo antar-dompet, tunjangan internal, pinjam kantong, atau putar limit kartu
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

        <div className="flex flex-wrap gap-1.5 border-b border-[#ede7e0] px-5 py-3">
          <button
            type="button"
            onClick={() => {
              setTab('transfer');
              setErrorMsg(null);
            }}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-all ${
              tab === 'transfer'
                ? 'bg-[#281c1d] text-[#fffcfa]'
                : 'border border-[#e3dcd5] bg-white text-[#6c625f]'
            }`}
          >
            <ArrowRightLeft className="h-3.5 w-3.5" />
            Pindah Saldo
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('loan');
              setErrorMsg(null);
            }}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-all ${
              tab === 'loan'
                ? 'bg-[#281c1d] text-[#fffcfa]'
                : 'border border-[#e3dcd5] bg-white text-[#6c625f]'
            }`}
          >
            <PiggyBank className="h-3.5 w-3.5" />
            Pinjam Tabungan
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('cc');
              setErrorMsg(null);
            }}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-all ${
              tab === 'cc'
                ? 'bg-[#281c1d] text-[#fffcfa]'
                : 'border border-[#e3dcd5] bg-white text-[#6c625f]'
            }`}
          >
            <CreditCard className="h-3.5 w-3.5" />
            Putar Limit Kartu
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {errorMsg && (
            <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
              {errorMsg}
            </div>
          )}

          {tab === 'transfer' ? (
            <form onSubmit={handleTransferSubmit} className="flex flex-col gap-3">
              <div className="rounded-2xl border border-[#e5ded6] bg-white p-3.5">
                <p className="text-[11px] text-[#8b817c]">Saldo Tabungan Keluarga Saat Ini</p>
                <p className="mt-0.5 text-[18px] font-semibold tabular-nums text-[#2b1e20]">
                  {idr(savingsBalance)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Dari Dompet / Rekening
                  <select
                    value={fromCoaId}
                    onChange={(e) => setFromCoaId(e.target.value)}
                    className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-2 text-[12.5px] text-[#2b1e20] outline-none"
                  >
                    {assetCoas.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Ke Dompet / Kantong
                  <select
                    value={toCoaId}
                    onChange={(e) => setToCoaId(e.target.value)}
                    className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-2 text-[12.5px] text-[#2b1e20] outline-none"
                  >
                    {assetCoas.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Nominal Transfer (Rp)
                  <input
                    type="text"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    placeholder="1000000"
                    required
                    className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Tanggal
                  <input
                    type="date"
                    value={transferDate}
                    onChange={(e) => setTransferDate(e.target.value)}
                    className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-2 text-[12.5px] text-[#2b1e20] outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                Catatan (Opsional)
                <input
                  type="text"
                  value={transferNote}
                  onChange={(e) => setTransferNote(e.target.value)}
                  placeholder="mis. Top-up GoPay / Sisih Tabungan"
                  className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none focus:border-[#281c1d]"
                />
              </label>

              <label className="flex items-center gap-2 rounded-xl border border-[#e5ded6] bg-white px-3 py-2 text-[11.5px] text-[#4a413e]">
                <input
                  type="checkbox"
                  checked={isInternalAllowance}
                  onChange={(e) => setIsInternalAllowance(e.target.checked)}
                />
                <span>
                  Catat sebagai <strong>Nafkah / Tunjangan Internal</strong> (otomatis kurangi
                  Safe-to-Spend pengirim &amp; tambah ke penerima tanpa double-count keluarga)
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting || parsedTransfer <= 0 || fromCoaId === toCoaId}
                className="mt-1 w-full rounded-xl bg-[#281c1d] py-2.5 text-[13px] font-semibold text-[#fffcfa] disabled:opacity-50"
              >
                {submitting
                  ? 'Memproses...'
                  : isInternalAllowance
                    ? 'Kirim Nafkah / Tunjangan'
                    : 'Pindah Saldo'}
              </button>
            </form>
          ) : tab === 'loan' ? (
            <form onSubmit={handleBorrowSubmit} className="flex flex-col gap-3">
              <div className="rounded-2xl border border-[#e5ded6] bg-white p-3.5">
                <p className="text-[11px] text-[#8b817c]">Saldo Tabungan Keluarga Saat Ini</p>
                <p className="mt-0.5 text-[18px] font-semibold tabular-nums text-[#2b1e20]">
                  {idr(savingsBalance)}
                </p>
              </div>

              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                Keperluan / Judul Pinjaman
                <input
                  type="text"
                  value={loanTitle}
                  onChange={(e) => setLoanTitle(e.target.value)}
                  placeholder="Contoh: Ganti Defisit Pangan Des 2026"
                  required
                  className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none focus:border-[#281c1d]"
                />
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Nominal Pinjam (Rp)
                  <input
                    type="text"
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(e.target.value)}
                    placeholder="900000"
                    required
                    className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Tenor Cicilan (Bulan)
                  <input
                    type="number"
                    min={1}
                    max={36}
                    value={loanTenor}
                    onChange={(e) => setLoanTenor(Math.max(1, Number(e.target.value) || 1))}
                    className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Masuk ke Kas
                  <select
                    value={targetCoaId}
                    onChange={(e) => setTargetCoaId(e.target.value)}
                    className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-2 text-[12.5px] text-[#2b1e20] outline-none"
                  >
                    {assetCoas.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Tanggal Pinjam
                  <input
                    type="date"
                    value={loanDate}
                    onChange={(e) => setLoanDate(e.target.value)}
                    className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-2 text-[12.5px] text-[#2b1e20] outline-none"
                  />
                </label>
              </div>

              {perMonthPreview > 0 && (
                <div className="rounded-xl border border-[#e5ded6] bg-[#f7f4f1] px-3.5 py-2.5 text-[12px] text-[#4a413e]">
                  Cicilan per bulan mulai bulan depan:{' '}
                  <strong className="text-[#2b1e20]">
                    {idr(perMonthPreview)} × {loanTenor} bln
                  </strong>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-1 w-full rounded-xl bg-[#281c1d] py-2.5 text-[13px] font-semibold text-[#fffcfa] disabled:opacity-50"
              >
                {submitting ? 'Memproses...' : 'Catat Pinjam Tabungan'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleCcSubmit} className="flex flex-col gap-3">
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5">
                <p className="text-[11px] font-medium text-amber-800">
                  Sisa Limit Tersedia (Uang Panas)
                </p>
                <p className="mt-0.5 text-[18px] font-semibold tabular-nums text-amber-950">
                  {idr(hotMoney.available_limit)}
                </p>
                <p className="mt-0.5 text-[10.5px] text-amber-700">
                  Terpakai {idr(hotMoney.used_balance)} dari {idr(hotMoney.total_limit)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Pokok Rollover (Rp)
                  <input
                    type="text"
                    value={principal}
                    onChange={(e) => setPrincipal(e.target.value)}
                    placeholder="3000000"
                    required
                    className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Biaya Admin / Fee (Rp)
                  <input
                    type="text"
                    value={fee}
                    onChange={(e) => setFee(e.target.value)}
                    placeholder="60000"
                    className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                Sumber Bayar Fee
                <select
                  value={feePaidFrom}
                  onChange={(e) => setFeePaidFrom(e.target.value as 'LIMIT' | 'BANK')}
                  className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none"
                >
                  <option value="LIMIT">Bebankan ke Limit CC (Pokok + Fee)</option>
                  <option value="BANK">Bayar Cash dari Bank Payroll</option>
                </select>
              </label>

              {feePaidFrom === 'BANK' && (
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Rekening Pembayar Fee
                  <select
                    value={walletCoaId}
                    onChange={(e) => setWalletCoaId(e.target.value)}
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

              <div className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Tanggal Rollover
                  <input
                    type="date"
                    value={rolloverDate}
                    onChange={(e) => setRolloverDate(e.target.value)}
                    className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-2 text-[12.5px] text-[#2b1e20] outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
                  Catatan
                  <input
                    type="text"
                    value={ccNote}
                    onChange={(e) => setCcNote(e.target.value)}
                    placeholder="Fee 2%"
                    className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-2 text-[12.5px] text-[#2b1e20] outline-none"
                  />
                </label>
              </div>

              {overLimit && (
                <p className="text-[11.5px] font-medium text-red-600">
                  Total tarikan ({idr(ccLimitNeeded)}) melebihi sisa limit CC!
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || overLimit || parsedPrincipal <= 0}
                className="mt-1 w-full rounded-xl bg-[#281c1d] py-2.5 text-[13px] font-semibold text-[#fffcfa] disabled:opacity-50"
              >
                {submitting ? 'Memproses...' : 'Eksekusi Rollover CC'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
