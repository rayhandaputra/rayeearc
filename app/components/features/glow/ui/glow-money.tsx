import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ListFilter,
  NotebookPen,
  Pencil,
  Plus,
} from 'lucide-react';
import { moneyApi } from '~/modules/glow/api';
import type { ActiveBillOrInstallment, MoneyDashboardPayload } from '../types';
import { GLOW_TODAY, toGlowDateKey, useGlowStore } from './glow-context';
import { useGlowI18n } from './glow-i18n';
import { BillsDrawer } from './money/BillsDrawer';
import { CategoriesDrawer } from './money/CategoriesDrawer';
import { DebtAndCcDrawer } from './money/DebtAndCcDrawer';
import { EditBillModal } from './money/EditBillModal';
import { formatDateShort, idr, parseIdrInt } from './money/format';
import { MoneyAgentDrawer } from './money/MoneyAgentDrawer';
import { MoneyDetailsDrawer } from './money/MoneyDetailsDrawer';
import { OpeningBalanceModal } from './money/OpeningBalanceModal';
import { PaymentModal } from './money/PaymentModal';
import { ArrearsModal } from './money/ArrearsModal';
import { FeatureNotesDrawer } from './money/FeatureNotesDrawer';
import { QuickRecordModal } from './money/QuickRecordModal';
import { SalaryTimelineDrawer } from './money/SalaryTimelineDrawer';

export function GlowMoneyView() {
  const { state } = useGlowStore();
  const { formatDate } = useGlowI18n();

  const [monthOffset, setMonthOffset] = useState(0);
  const [recordedBy, setRecordedBy] = useState<'Suami' | 'Istri'>('Suami');
  const [scopeMode, setScopeMode] = useState<'family' | 'person'>('family');
  const [scopeUserId, setScopeUserId] = useState<string | null>(null);

  const [dashboard, setDashboard] = useState<MoneyDashboardPayload | null>(
    state.moneyDashboard ?? null,
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Drawers & Modals
  const [quickRecordOpen, setQuickRecordOpen] = useState(false);
  const [agentDrawerOpen, setAgentDrawerOpen] = useState(false);
  const [detailsDrawerOpen, setDetailsDrawerOpen] = useState(false);
  const [billsDrawerOpen, setBillsDrawerOpen] = useState(false);
  const [arrearsModalOpen, setArrearsModalOpen] = useState(false);
  const [featureNotesOpen, setFeatureNotesOpen] = useState(false);
  const [categoriesDrawerOpen, setCategoriesDrawerOpen] = useState(false);
  const [salaryDrawerOpen, setSalaryDrawerOpen] = useState(false);
  const [debtCcDrawerOpen, setDebtCcDrawerOpen] = useState(false);
  const [openingBalanceModalOpen, setOpeningBalanceModalOpen] = useState(false);
  const [payingItem, setPayingItem] = useState<ActiveBillOrInstallment | null>(null);
  const [editingBillItem, setEditingBillItem] = useState<ActiveBillOrInstallment | null>(null);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [paidItems, setPaidItems] = useState<ActiveBillOrInstallment[]>([]);

  // Confirm Salary card ("Gaji sudah masuk?")
  const [salaryConfirmAmount, setSalaryConfirmAmount] = useState('');
  const [salaryConfirmDate, setSalaryConfirmDate] = useState(toGlowDateKey(GLOW_TODAY));
  const [submittingSalary, setSubmittingSalary] = useState(false);
  const [executingTransferId, setExecutingTransferId] = useState<string | null>(null);

  const viewMonth = useMemo(() => {
    let baseYear = GLOW_TODAY.getFullYear();
    let baseMonth =
      GLOW_TODAY.getDate() < 28 ? GLOW_TODAY.getMonth() - 1 : GLOW_TODAY.getMonth();
    if (baseMonth < 0) {
      baseMonth = 11;
      baseYear -= 1;
    }
    // If today is before recording start (2026-12 = 28 Des 2026), default to cycle 28 Des 2026
    if (baseYear < 2026 || (baseYear === 2026 && baseMonth < 11)) {
      baseYear = 2026;
      baseMonth = 11;
    }
    return new Date(baseYear, baseMonth + monthOffset, 1);
  }, [monthOffset]);
  const targetYear = viewMonth.getFullYear();
  const targetMonth = viewMonth.getMonth() + 1;

  const refreshDashboard = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    const [res, paidRes] = await Promise.all([
      moneyApi.getDashboard(targetYear, targetMonth, 'month', scopeMode, scopeUserId),
      moneyApi.getBills('paid'),
    ]);
    if (res.error) setErrorMsg(res.error);
    if (res.data) {
      setDashboard(res.data);
      if (res.data.salary?.amount > 0) {
        setSalaryConfirmAmount((prev) => prev || String(res.data!.salary.amount));
      }
      const startDate = res.data.period.start_date;
      const endDate = res.data.period.end_date;
      const allPaid = (paidRes.data?.grouped ?? []).flatMap((g) => g.items);
      setPaidItems(
        allPaid.filter((b) =>
          startDate && endDate
            ? b.due_date >= startDate && b.due_date <= endDate
            : b.period_key === res.data!.period.period_key,
        ),
      );
    }
    setLoading(false);
  }, [targetYear, targetMonth, scopeMode, scopeUserId]);

  useEffect(() => {
    void moneyApi.getMe().then((res) => {
      if (res.data?.authenticated && res.data.user) {
        setRecordedBy(res.data.user.member_label === 'Istri' ? 'Istri' : 'Suami');
      }
    });
  }, []);

  useEffect(() => {
    void refreshDashboard();
  }, [refreshDashboard]);

  const coas = dashboard?.coas ?? [];
  const assetCoas = useMemo(
    () =>
      coas.filter(
        (c) =>
          c.type === 'ASSET' &&
          (scopeMode === 'family' || !scopeUserId || c.fund_holder_user_id === scopeUserId),
      ),
    [coas, scopeMode, scopeUserId],
  );
  const expenseCoas = useMemo(
    () =>
      coas.filter(
        (c) =>
          c.type === 'EXPENSE' &&
          !c.is_parent &&
          (scopeMode === 'family' ||
            !scopeUserId ||
            c.fund_holder_user_id === scopeUserId ||
            c.is_family_budget),
      ),
    [coas, scopeMode, scopeUserId],
  );
  const incomeCoas = useMemo(
    () => coas.filter((c) => c.type === 'INCOME' && c.id !== 'coa_02' && c.id !== 'coa_04'),
    [coas],
  );

  const budgetedCategories = useMemo(() => {
    const priority = (name: string) => {
      const n = name.toLowerCase();
      if (n.includes('belanja & makan')) return 0;
      if (n === 'bensin' || n.includes('bensin')) return 1;
      if (n.includes('kebutuhan') && n.includes('istri')) return 2;
      if (n === 'listrik' || n.includes('listrik')) return 3;
      return 99;
    };
    return expenseCoas
      .filter(
        (c) =>
          c.id !== 'coa_12' &&
          c.id !== 'coa_19' &&
          (c.effective_budget ?? c.monthly_budget ?? 0) > 0 &&
          (scopeMode === 'family' || !c.is_family_budget),
      )
      .sort((a, b) => priority(a.name) - priority(b.name));
  }, [expenseCoas, scopeMode]);

  const summary = dashboard?.summary ?? {
    safe_to_spend: 0,
    total_income: 0,
    total_spending: 0,
    total_bills: 0,
    total_installments: 0,
    total_savings_balance: 0,
    total_remaining_debt: 0,
    net_worth: 0,
  };
  const salary = dashboard?.salary;
  const hotMoney = dashboard?.hot_money ?? {
    total_limit: 10000000,
    used_balance: 0,
    available_limit: 10000000,
    next_due_date: '2027-01-05',
    billing_date: 15,
    due_date: 5,
  };

  const isPreRecording = salary?.status === 'PRE_RECORDING';
  const hasOpeningBalance = dashboard?.has_opening_balance ?? false;
  const isSalaryProjected = salary?.status === 'PROJECTED';

  const heroValue = isSalaryProjected
    ? (dashboard?.projection?.projected_net_surplus ?? 0)
    : summary.safe_to_spend;

  const handleConfirmSalary = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseIdrInt(salaryConfirmAmount) || (salary?.amount ?? 0);
    if (val <= 0 || submittingSalary) return;
    setSubmittingSalary(true);
    setErrorMsg(null);
    const res = await moneyApi.confirmSalary({
      year: targetYear,
      month: targetMonth,
      amount: val,
      received_date: salaryConfirmDate,
      wallet_coa_id: assetCoas[0]?.id ?? 'coa_01',
    });
    setSubmittingSalary(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    await refreshDashboard();
  };

  const jumpToDec2026Cycle = () => {
    const baseMonth =
      GLOW_TODAY.getDate() < 28 ? GLOW_TODAY.getMonth() - 1 : GLOW_TODAY.getMonth();
    const baseTotal = GLOW_TODAY.getFullYear() * 12 + baseMonth;
    const dec2026Total = 2026 * 12 + 11;
    setMonthOffset(dec2026Total - baseTotal);
  };

  const visibleCategories = showAllCategories
    ? budgetedCategories
    : budgetedCategories.slice(0, 4);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 pb-24">
      {/* Topbar Sederhana & Responsif HP */}
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Siklus sebelumnya"
            onClick={() => setMonthOffset((v) => v - 1)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e3dcd5] bg-[#faf8f5] text-[#6c625f] hover:bg-[#efeae4]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-[15px] font-semibold text-[#2b1e20] sm:text-[17px]">
            {dashboard?.period?.cycle_label ?? formatDate(viewMonth, { month: 'long', year: 'numeric' })}
          </span>
          <button
            type="button"
            aria-label="Siklus berikutnya"
            onClick={() => setMonthOffset((v) => v + 1)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e3dcd5] bg-[#faf8f5] text-[#6c625f] hover:bg-[#efeae4]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          {loading && <span className="text-[11.5px] text-[#8b817c]">Memuat...</span>}
        </div>

        <div className="flex items-center gap-2">
          {!isPreRecording && hasOpeningBalance && (
            <button
              type="button"
              onClick={() => setQuickRecordOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#281c1d] px-4 py-2 text-[12.5px] font-semibold text-white hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" />
              Catat
            </button>
          )}
          <button
            type="button"
            onClick={() => setAgentDrawerOpen(true)}
            className="flex items-center gap-1.5 rounded-full border border-[#e3dcd5] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#2b1e20] hover:bg-[#efeae4]"
          >
            <Bot className="h-3.5 w-3.5" />
            Tanya AI
          </button>
          <button
            type="button"
            onClick={() => setFeatureNotesOpen(true)}
            className="flex items-center gap-1.5 rounded-full border border-[#e3dcd5] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#2b1e20] hover:bg-[#efeae4]"
          >
            <NotebookPen className="h-3.5 w-3.5" />
            Ide Fitur
          </button>
          <button
            type="button"
            onClick={() => setDetailsDrawerOpen(true)}
            className="flex items-center gap-1.5 rounded-full border border-[#e3dcd5] bg-white px-3.5 py-2 text-[12.5px] font-semibold text-[#2b1e20] hover:bg-[#efeae4]"
          >
            <ListFilter className="h-3.5 w-3.5" />
            Rincian
          </button>
        </div>
      </header>

      {errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-[12.5px] text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Kondisi 1: Siklus Pra-Pencatatan (< 2026-12) */}
      {isPreRecording ? (
        <section className="rounded-[24px] border border-[#e5ded6] bg-[#faf8f5] p-6 text-center">
          <p className="text-[16px] font-semibold text-[#2b1e20]">
            {salary?.label ?? 'Sebelum mulai pencatatan'}
          </p>
          <p className="mt-1 text-[13px] text-[#6c625f]">
            Pencatatan keuangan keluarga dimulai pada siklus 28 Des 2026 - 27 Jan 2027.
          </p>
          <button
            type="button"
            onClick={jumpToDec2026Cycle}
            className="mt-4 rounded-full bg-[#281c1d] px-5 py-2.5 text-[13px] font-semibold text-white hover:opacity-90"
          >
            Ke siklus 28 Des
          </button>
        </section>
      ) : !hasOpeningBalance ? (
        /* Kondisi 2: Belum Ada Saldo Awal -> Panduan 3 Langkah (Tanpa Angka Minus) */
        <section className="space-y-3 rounded-[24px] border border-[#e5ded6] bg-[#faf8f5] p-5">
          <div>
            <h2 className="text-[17px] font-semibold text-[#2b1e20]">
              Yuk mulai pencatatan rapi!
            </h2>
            <p className="mt-0.5 text-[13px] text-[#6c625f]">
              Ikuti 3 langkah ini dulu sebelum memakai Uang Bebas:
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e5ded6] bg-white p-4">
              <div>
                <p className="text-[13.5px] font-semibold text-[#2b1e20]">
                  1. Isi Saldo Awal Rekening &amp; Sisa Cicilan
                </p>
                <p className="mt-0.5 text-[12px] text-[#6c625f]">
                  Catat saldo akhir 27 Des sebelum gaji masuk.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpeningBalanceModalOpen(true)}
                className="rounded-full bg-[#281c1d] px-4 py-2 text-[12.5px] font-semibold text-white hover:opacity-90"
              >
                Isi Saldo Awal
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e5ded6] bg-white p-4">
              <div>
                <p className="text-[13.5px] font-semibold text-[#2b1e20]">
                  2. Cek Yang Harus Dibayar
                </p>
                <p className="mt-0.5 text-[12px] text-[#6c625f]">
                  Total tagihan, cicilan &amp; nafkah:{' '}
                  {idr(
                    (dashboard?.active_bills_and_installments ?? []).reduce((s, b) => s + b.amount, 0) +
                      (dashboard?.planned_transfers ?? []).reduce((s, pt) => s + pt.amount, 0),
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  document
                    .getElementById('yang-harus-dibayar')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="rounded-full border border-[#e3dcd5] bg-[#faf8f5] px-4 py-1.5 text-[12.5px] font-semibold text-[#2b1e20] hover:bg-[#efeae4]"
              >
                Lihat
              </button>
            </div>

            <div className="rounded-2xl border border-[#e5ded6] bg-white p-4">
              <p className="text-[13.5px] font-semibold text-[#2b1e20]">
                3. Konfirmasi Gaji saat Uang Masuk
              </p>
              <p className="mt-0.5 text-[12px] text-[#6c625f]">
                Jadwal gajian tgl {salary?.payday ?? 28} ({idr(salary?.amount ?? 0)}).
              </p>
            </div>
          </div>
        </section>
      ) : (
        /* Kondisi 3: Mode Normal */
        <>
          {/* 1. Uang Bebas / Sisa setelah gajian */}
          <section className="rounded-[24px] border border-[#e5ded6] bg-[#faf8f5] p-5">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[13px] font-medium text-[#6c625f]">
                {isSalaryProjected ? 'Sisa setelah gajian' : 'Uang Bebas'}
                {scopeMode === 'person' ? ' (sebelum pos Bersama)' : ''}
              </p>
            </div>

            <p
              className={`mt-1 text-[32px] font-bold leading-tight tabular-nums ${
                heroValue < 0 ? 'text-red-700' : 'text-[#2b1e20]'
              }`}
            >
              {heroValue < 0 ? `Kurang ${idr(Math.abs(heroValue))}` : idr(heroValue)}
            </p>

            {isSalaryProjected ? (
              <p className="mt-1.5 text-[12.5px] text-[#6c625f]">
                Uang yang ada sekarang: <strong>{idr(dashboard?.formula?.kas_dan_bank ?? 0)}</strong>
              </p>
            ) : (
              <p className="mt-1.5 text-[12.5px] text-[#6c625f]">
                Uang di rekening {idr(dashboard?.formula?.kas_dan_bank ?? 0)} · Sudah ada jatahnya{' '}
                {idr(
                  (dashboard?.formula?.tagihan_belum_dibayar ?? 0) +
                    (dashboard?.formula?.utang_cc_belum_dilunasi ?? 0) +
                    (dashboard?.formula?.sisa_anggaran ?? 0) +
                    (dashboard?.formula?.dana_kantong ?? 0),
                )}
              </p>
            )}

            {scopeMode === 'person' && (
              <p className="mt-1 text-[12px] font-medium text-[#6c625f]">
                Referensi Pos Bersama: {idr(dashboard?.formula?.total_pos_bersama ?? 0)}
              </p>
            )}
          </section>

          {/* 2. Kartu "Gaji sudah masuk?" (saat gaji masih PROJECTED) */}
          {isSalaryProjected && (
            <section className="rounded-[24px] border border-[#e5ded6] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#2b1e20]">Gaji sudah masuk?</h2>
                <span className="rounded-full bg-[#efeae4] px-2.5 py-0.5 text-[11px] font-medium text-[#6c625f]">
                  Belum diterima
                </span>
              </div>
              <form onSubmit={handleConfirmSalary} className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <input
                  type="text"
                  inputMode="numeric"
                  value={salaryConfirmAmount}
                  onChange={(e) => setSalaryConfirmAmount(e.target.value)}
                  placeholder="Nominal Rp"
                  required
                  className="rounded-xl border border-[#dfd7cf] bg-[#faf8f5] px-3 py-2 text-[13px] font-semibold tabular-nums text-[#2b1e20] outline-none"
                />
                <input
                  type="date"
                  value={salaryConfirmDate}
                  onChange={(e) => setSalaryConfirmDate(e.target.value)}
                  required
                  className="rounded-xl border border-[#dfd7cf] bg-[#faf8f5] px-3 py-2 text-[13px] text-[#2b1e20] outline-none"
                />
                <button
                  type="submit"
                  disabled={submittingSalary}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#281c1d] px-4 py-2 text-[13px] font-semibold text-white hover:opacity-90 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {submittingSalary ? 'Menyimpan...' : 'Konfirmasi Masuk'}
                </button>
              </form>
            </section>
          )}
        </>
      )}

      {/* 3. Yang Harus Dibayar */}
      {!isPreRecording && (
        <section
          id="yang-harus-dibayar"
          className="rounded-[24px] border border-[#e5ded6] bg-white p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-semibold text-[#2b1e20]">Yang Harus Dibayar</h2>
              {!hasOpeningBalance && (
                <p className="text-[12px] font-medium text-[#6c625f]">
                  Total:{' '}
                  <strong className="tabular-nums text-[#2b1e20]">
                    {idr(
                      (dashboard?.active_bills_and_installments ?? []).reduce((s, b) => s + b.amount, 0) +
                        (dashboard?.planned_transfers ?? []).reduce((s, pt) => s + pt.amount, 0),
                    )}
                  </strong>
                </p>
              )}
            </div>
            {hasOpeningBalance && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setArrearsModalOpen(true)}
                  className="rounded-xl border border-[#9a3412]/30 bg-[#f0e5de] px-3 py-1 text-[12px] font-semibold text-[#9a3412] hover:bg-[#e6d5ca]"
                >
                  + Catat Nunggak
                </button>
                <button
                  type="button"
                  onClick={() => setBillsDrawerOpen(true)}
                  className="text-[12.5px] font-medium text-[#6c625f] underline hover:text-[#2b1e20]"
                >
                  Lihat Semua
                </button>
              </div>
            )}
          </div>

          {(dashboard?.active_bills_and_installments?.length ?? 0) === 0 &&
          (dashboard?.planned_transfers?.length ?? 0) === 0 ? (
            <p className="mt-3 text-[13px] text-[#6c625f]">
              Tidak ada tagihan atau cicilan yang harus dibayar di siklus ini.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[#ede7e0]">
              {(dashboard?.active_bills_and_installments ?? []).map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-[13.5px] font-medium text-[#2b1e20]">{b.title}</p>
                      {b.bill_type === 'ARREARS' && (
                        <span className="shrink-0 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                          Nunggak
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-[#6c625f]">
                      {b.bill_type === 'ARREARS'
                        ? 'Dana Nunggak'
                        : b.installment_kind === 'EXTERNAL_INSTALLMENT'
                          ? 'Cicilan Bank'
                          : b.kind === 'INSTALLMENT'
                            ? 'Cicilan Tabungan'
                            : 'Tagihan'}{' '}
                      · {formatDateShort(b.due_date)}
                      {b.note ? ` · ${b.note}` : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-[13.5px] font-semibold tabular-nums text-[#2b1e20]">
                      {idr(b.amount)}
                    </span>
                    {hasOpeningBalance && (
                      <>
                        <button
                          type="button"
                          onClick={() => setEditingBillItem(b)}
                          aria-label={`Edit ${b.title}`}
                          className="rounded-lg p-1.5 text-[#6c625f] hover:bg-[#efeae4]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPayingItem(b)}
                          className="rounded-xl bg-[#281c1d] px-3.5 py-1.5 text-[12px] font-semibold text-white hover:opacity-90"
                        >
                          Bayar
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}

              {(dashboard?.planned_transfers ?? [])
                .filter((pt) => pt.status === 'belum ditransfer')
                .map((pt) => {
                  const srcBalance = assetCoas.find((c) => c.id === pt.source_coa_id)?.balance;
                  const insufficient = srcBalance !== undefined && srcBalance < pt.amount;
                  return (
                    <div key={pt.id} className="flex flex-wrap items-center justify-between gap-2 py-3 last:pb-0">
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-medium text-[#2b1e20]">
                          {pt.title} → {pt.target_coa_name}
                        </p>
                        <p className="text-[12px] text-[#6c625f]">
                          Rencana transfer · {pt.status}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[13.5px] font-semibold tabular-nums text-[#2b1e20]">
                          {idr(pt.amount)}
                        </span>
                        {hasOpeningBalance && (
                          <button
                            type="button"
                            disabled={executingTransferId === pt.id || insufficient}
                            onClick={async () => {
                              if (executingTransferId || insufficient) return;
                              setExecutingTransferId(pt.id);
                              setErrorMsg(null);
                              const res = await moneyApi.executePlannedTransfer({
                                plan_id: pt.id,
                                period_key: dashboard?.period.period_key ?? salary?.period_key ?? '2026-12',
                                transfer_date: toGlowDateKey(GLOW_TODAY),
                                recorded_by: recordedBy,
                              });
                              setExecutingTransferId(null);
                              if (res.error) {
                                setErrorMsg(res.error);
                                return;
                              }
                              void refreshDashboard();
                            }}
                            className="rounded-xl bg-[#281c1d] px-3.5 py-1.5 text-[12px] font-semibold text-white hover:opacity-90 disabled:opacity-50"
                          >
                            {executingTransferId === pt.id
                              ? 'Proses...'
                              : insufficient
                                ? 'Saldo Kurang'
                                : 'Transfer'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

              {((dashboard?.planned_transfers ?? []).some((pt) => pt.status === 'sudah ditransfer') ||
                paidItems.length > 0) && (
                <div className="pt-3">
                  <p className="mb-1.5 text-[11.5px] font-semibold uppercase tracking-wide text-[#3f8f5f]">
                    Selesai
                  </p>
                  <div className="divide-y divide-[#ede7e0]">
                    {paidItems.map((b) => (
                      <div key={`paid-${b.id}`} className="flex items-center justify-between gap-2 py-2.5 text-[#6c625f]">
                        <div className="flex min-w-0 items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#3f8f5f]" />
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-medium text-[#2b1e20]">{b.title}</p>
                            <p className="text-[11.5px]">Sudah dibayar · {formatDateShort(b.due_date)}</p>
                          </div>
                        </div>
                        <span className="shrink-0 text-[13px] font-semibold tabular-nums text-[#2b1e20]">
                          {idr(b.amount)}
                        </span>
                      </div>
                    ))}
                    {(dashboard?.planned_transfers ?? [])
                      .filter((pt) => pt.status === 'sudah ditransfer')
                      .map((pt) => (
                        <div key={`done-${pt.id}`} className="flex items-center justify-between gap-2 py-2.5 text-[#6c625f]">
                          <div className="flex min-w-0 items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#3f8f5f]" />
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-medium text-[#2b1e20]">
                                {pt.title} → {pt.target_coa_name}
                              </p>
                              <p className="text-[11.5px]">Sudah ditransfer</p>
                            </div>
                          </div>
                          <span className="shrink-0 text-[13px] font-semibold tabular-nums text-[#2b1e20]">
                            {idr(pt.amount)}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* 4. Jatah per Kategori (hanya setelah saldo awal diisi) */}
      {!isPreRecording && hasOpeningBalance && budgetedCategories.length > 0 && (
        <section className="rounded-[24px] border border-[#e5ded6] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-[#2b1e20]">Jatah per Kategori</h2>
            {budgetedCategories.length > 4 && (
              <button
                type="button"
                onClick={() => setShowAllCategories((v) => !v)}
                className="text-[12.5px] font-medium text-[#6c625f] underline hover:text-[#2b1e20]"
              >
                {showAllCategories ? 'Tampilkan ringkas' : 'Lihat semua'}
              </button>
            )}
          </div>

          <div className="mt-3 space-y-3">
            {visibleCategories.map((c) => {
              const budget = c.effective_budget ?? c.monthly_budget ?? 0;
              const spent = c.actual_spent ?? 0;
              const remaining = Math.max(0, budget - spent);
              const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
              return (
                <div key={c.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[13px]">
                    <span className="font-medium text-[#2b1e20]">
                      {c.parent_name ? `${c.parent_name} · ${c.name}` : c.name}
                    </span>
                    <span className="tabular-nums text-[#6c625f]">
                      Sisa <strong className="text-[#2b1e20]">{idr(remaining)}</strong> dari {idr(budget)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#ede7e0]">
                    <div
                      className={`h-full rounded-full ${pct >= 100 ? 'bg-red-600' : 'bg-[#3f8f5f]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Tombol Sticky + Catat (Mobile-First, di atas bottom nav HP, hanya setelah saldo awal diisi) */}
      {!isPreRecording && hasOpeningBalance && (
        <div className="pointer-events-none fixed bottom-20 left-0 right-0 z-40 flex justify-center px-4 sm:bottom-6">
          <button
            type="button"
            onClick={() => setQuickRecordOpen(true)}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-[#281c1d] px-6 py-3.5 text-[14px] font-semibold text-white shadow-xl hover:opacity-95"
          >
            <Plus className="h-4 w-4" />
            Catat
          </button>
        </div>
      )}

      {/* Modals & Drawers */}
      <QuickRecordModal
        open={quickRecordOpen}
        onClose={() => setQuickRecordOpen(false)}
        defaultDate={toGlowDateKey(GLOW_TODAY)}
        assetCoas={assetCoas}
        expenseCoas={expenseCoas}
        incomeCoas={incomeCoas}
        scopeMode={scopeMode}
        recordedBy={recordedBy}
        onSaved={() => void refreshDashboard()}
      />

      <MoneyAgentDrawer
        open={agentDrawerOpen}
        onClose={() => setAgentDrawerOpen(false)}
        onSaved={refreshDashboard}
      />

      <MoneyDetailsDrawer
        open={detailsDrawerOpen}
        onClose={() => setDetailsDrawerOpen(false)}
        dashboard={dashboard}
        scopeMode={scopeMode}
        scopeUserId={scopeUserId}
        familyMembers={dashboard?.family_members ?? []}
        onChangeScope={(mode, uid, label) => {
          setScopeMode(mode);
          setScopeUserId(uid);
          if (label) setRecordedBy(label === 'Istri' ? 'Istri' : 'Suami');
        }}
        onOpenOpeningBalance={() => setOpeningBalanceModalOpen(true)}
        onOpenCategories={() => setCategoriesDrawerOpen(true)}
        onOpenSalaryTimeline={() => setSalaryDrawerOpen(true)}
        onOpenDebtCc={() => setDebtCcDrawerOpen(true)}
        onChanged={() => void refreshDashboard()}
      />

      <BillsDrawer
        open={billsDrawerOpen}
        onClose={() => setBillsDrawerOpen(false)}
        assetCoas={assetCoas}
        expenseCoas={expenseCoas}
        recordedBy={recordedBy}
        onChanged={() => void refreshDashboard()}
      />
      <CategoriesDrawer
        open={categoriesDrawerOpen}
        onClose={() => setCategoriesDrawerOpen(false)}
        year={targetYear}
        month={targetMonth}
        totalIncome={summary.total_income}
        totalLiquidAssets={summary.total_liquid_assets ?? summary.total_savings_balance}
        expenseBudgetTotal={summary.total_expense_budget ?? 0}
        savingsTargetTotal={summary.total_savings_target ?? summary.savings_goal?.target_monthly ?? 0}
        monthlyBillsAndInstallments={summary.total_bills + summary.total_installments}
        totalAllDebt={summary.total_all_debt ?? summary.total_remaining_debt}
        familyMembers={dashboard?.family_members ?? []}
        onChanged={() => void refreshDashboard()}
      />
      <SalaryTimelineDrawer
        open={salaryDrawerOpen}
        onClose={() => setSalaryDrawerOpen(false)}
        currentYear={targetYear}
        onChanged={() => void refreshDashboard()}
      />
      <DebtAndCcDrawer
        open={debtCcDrawerOpen}
        onClose={() => setDebtCcDrawerOpen(false)}
        assetCoas={assetCoas}
        hotMoney={hotMoney}
        savingsBalance={summary.total_savings_balance}
        recordedBy={recordedBy}
        onChanged={() => void refreshDashboard()}
      />
      <OpeningBalanceModal
        open={openingBalanceModalOpen}
        onClose={() => setOpeningBalanceModalOpen(false)}
        onSaved={() => void refreshDashboard()}
      />
      <PaymentModal
        key={payingItem?.id ?? 'closed'}
        item={payingItem}
        onClose={() => setPayingItem(null)}
        assetCoas={assetCoas}
        expenseCoas={expenseCoas}
        activePeriodKey={dashboard?.period?.period_key}
        recordedBy={recordedBy}
        onPaid={() => void refreshDashboard()}
      />
      <ArrearsModal
        open={arrearsModalOpen}
        onClose={() => setArrearsModalOpen(false)}
        expenseCoas={expenseCoas}
        familyMembers={dashboard?.family_members ?? []}
        defaultUserId={dashboard?.scope?.user_id ?? undefined}
        onSaved={() => void refreshDashboard()}
      />
      <FeatureNotesDrawer
        open={featureNotesOpen}
        onClose={() => setFeatureNotesOpen(false)}
      />
      <EditBillModal
        key={editingBillItem?.id ?? 'closed-edit'}
        item={editingBillItem}
        onClose={() => setEditingBillItem(null)}
        expenseCoas={expenseCoas}
        onSaved={() => void refreshDashboard()}
      />
    </div>
  );
}
