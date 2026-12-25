import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Flame,
  FolderKanban,
  Pencil,
  Plus,
  Sparkles,
  Tag,
  Trash2,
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
import { OpeningBalanceModal } from './money/OpeningBalanceModal';
import { PaymentModal } from './money/PaymentModal';
import { SalaryTimelineDrawer } from './money/SalaryTimelineDrawer';

const CATEGORY_COLORS = ['#3f8f5f', '#3d6fb2', '#d95c2e', '#7a5fd0', '#d97736', '#d95c8f', '#c3a15f', '#8b817c'];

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

export function GlowMoneyView() {
  const { state } = useGlowStore();
  const { formatDate } = useGlowI18n();

  const [period, setPeriod] = useState<'month' | 'week'>('month');
  const [monthOffset, setMonthOffset] = useState(0);
  const [recordedBy, setRecordedBy] = useState<'Suami' | 'Istri'>('Suami');
  const [authUser, setAuthUser] = useState<{
    id: string;
    name: string;
    member_label: string;
    is_family_admin: boolean;
  } | null>(null);
  const [scopeMode, setScopeMode] = useState<'family' | 'person'>('family');
  const [scopeUserId, setScopeUserId] = useState<string | null>(null);

  const [dashboard, setDashboard] = useState<MoneyDashboardPayload | null>(
    state.moneyDashboard ?? null,
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Drawers
  const [billsDrawerOpen, setBillsDrawerOpen] = useState(false);
  const [categoriesDrawerOpen, setCategoriesDrawerOpen] = useState(false);
  const [salaryDrawerOpen, setSalaryDrawerOpen] = useState(false);
  const [debtCcDrawerOpen, setDebtCcDrawerOpen] = useState(false);
  const [openingBalanceModalOpen, setOpeningBalanceModalOpen] = useState(false);
  const [showCreditCardSection, setShowCreditCardSection] = useState(false);
  const [payingItem, setPayingItem] = useState<ActiveBillOrInstallment | null>(null);
  const [editingBillItem, setEditingBillItem] = useState<ActiveBillOrInstallment | null>(null);

  // Expense form (Gross + Discount)
  const [grossInput, setGrossInput] = useState('');
  const [hasPromo, setHasPromo] = useState(false);
  const [discountInput, setDiscountInput] = useState('');
  const [expenseNote, setExpenseNote] = useState('');
  const [expenseDate, setExpenseDate] = useState(toGlowDateKey(GLOW_TODAY));
  const [expenseCoaId, setExpenseCoaId] = useState('coa_05');
  const [walletCoaId, setWalletCoaId] = useState('coa_01');
  const [submittingExpense, setSubmittingExpense] = useState(false);

  // Add Bill / Installment inline form
  const [addingBill, setAddingBill] = useState(false);
  const [billKind, setBillKind] = useState<'RECURRING_BILL' | 'INSTALLMENT'>('RECURRING_BILL');
  const [billTitle, setBillTitle] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billDue, setBillDue] = useState(toGlowDateKey(GLOW_TODAY));
  const [billCoaId, setBillCoaId] = useState('coa_10');

  // Installment-specific fields
  const defaultStartPeriod = `${GLOW_TODAY.getFullYear()}-${String(GLOW_TODAY.getMonth() + 1).padStart(2, '0')}`;
  const [instInputMode, setInstInputMode] = useState<'PER_MONTH' | 'TOTAL'>('PER_MONTH');
  const [instRemainingMonths, setInstRemainingMonths] = useState(6);
  const [instStartPeriod, setInstStartPeriod] = useState(defaultStartPeriod);
  const [instEndPeriod, setInstEndPeriod] = useState(addMonthsPeriod(defaultStartPeriod, 5));
  const [instDueDay, setInstDueDay] = useState(5);

  // Add Income inline form
  const [addingIncome, setAddingIncome] = useState(false);
  const [incomeCoaId, setIncomeCoaId] = useState('coa_03');
  const [incomeAmount, setIncomeAmount] = useState('');
  const [incomeNote, setIncomeNote] = useState('');
  const [incomeDate, setIncomeDate] = useState(toGlowDateKey(GLOW_TODAY));

  // Confirm Salary inline form
  const [confirmingSalary, setConfirmingSalary] = useState(false);
  const [salaryConfirmAmount, setSalaryConfirmAmount] = useState('');
  const [salaryConfirmDate, setSalaryConfirmDate] = useState(toGlowDateKey(GLOW_TODAY));
  const [submittingSalary, setSubmittingSalary] = useState(false);
  const [executingTransferId, setExecutingTransferId] = useState<string | null>(null);

  const viewMonth = useMemo(() => {
    const baseMonth =
      GLOW_TODAY.getDate() < 28 ? GLOW_TODAY.getMonth() - 1 : GLOW_TODAY.getMonth();
    return new Date(GLOW_TODAY.getFullYear(), baseMonth + monthOffset, 1);
  }, [monthOffset]);
  const targetYear = viewMonth.getFullYear();
  const targetMonth = viewMonth.getMonth() + 1;

  const refreshDashboard = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    const res = await moneyApi.getDashboard(
      targetYear,
      targetMonth,
      period,
      scopeMode,
      scopeUserId,
    );
    if (res.error) setErrorMsg(res.error);
    if (res.data) setDashboard(res.data);
    setLoading(false);
  }, [targetYear, targetMonth, period, scopeMode, scopeUserId]);

  useEffect(() => {
    void moneyApi.getMe().then((res) => {
      if (res.data?.authenticated && res.data.user) {
        setAuthUser(res.data.user);
        setScopeMode('person');
        setScopeUserId(res.data.user.id);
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

  useEffect(() => {
    if (assetCoas.length > 0 && !assetCoas.some((c) => c.id === walletCoaId)) {
      setWalletCoaId(assetCoas[0].id);
    }
  }, [assetCoas, walletCoaId]);

  useEffect(() => {
    if (expenseCoas.length > 0 && !expenseCoas.some((c) => c.id === expenseCoaId)) {
      setExpenseCoaId(expenseCoas[0].id);
    }
  }, [expenseCoas, expenseCoaId]);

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
  const hotMoney = dashboard?.hot_money ?? {
    total_limit: 10000000,
    used_balance: 0,
    available_limit: 10000000,
    next_due_date: '',
    billing_date: 15,
    due_date: 5,
  };
  const salary = dashboard?.salary;

  const parsedGross = parseIdrInt(grossInput);
  const parsedDiscount = hasPromo ? parseIdrInt(discountInput) : 0;
  const netCashPreview = Math.max(0, parsedGross - parsedDiscount);
  const discountInvalid = parsedDiscount > parsedGross;

  const handleSubmitExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedGross <= 0 || discountInvalid) return;
    setSubmittingExpense(true);
    setErrorMsg(null);
    const res = await moneyApi.createExpense({
      coa_id: expenseCoaId,
      wallet_coa_id: walletCoaId,
      gross_amount: parsedGross,
      discount_amount: parsedDiscount,
      expense_date: expenseDate,
      note: expenseNote.trim() || undefined,
      recorded_by: recordedBy,
    });
    setSubmittingExpense(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setGrossInput('');
    setDiscountInput('');
    setHasPromo(false);
    setExpenseNote('');
    await refreshDashboard();
  };

  const handleSubmitBill = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseIdrInt(billAmount);
    if (!billTitle.trim() || val <= 0) return;
    setErrorMsg(null);
    const res =
      billKind === 'RECURRING_BILL'
        ? await moneyApi.createBill({
            kind: 'RECURRING_BILL',
            title: billTitle.trim(),
            amount: val,
            coa_id: billCoaId,
            due_date: billDue,
          })
        : await moneyApi.createBill({
            kind: 'INSTALLMENT',
            title: billTitle.trim(),
            input_mode: instInputMode,
            ...(instInputMode === 'PER_MONTH'
              ? { monthly_amount: val }
              : { total_amount: val }),
            remaining_months: instRemainingMonths,
            start_period: instStartPeriod,
            end_period: instEndPeriod,
            due_day: instDueDay,
            coa_id: null,
          });
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setBillTitle('');
    setBillAmount('');
    setAddingBill(false);
    await refreshDashboard();
  };

  const handleDeleteBill = async (item: ActiveBillOrInstallment) => {
    setErrorMsg(null);
    const targetId = item.loan_journal_id ?? item.id;
    const res = await moneyApi.deleteBill(targetId);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    await refreshDashboard();
  };

  const handleSubmitIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseIdrInt(incomeAmount);
    if (val <= 0) return;
    setErrorMsg(null);
    const res = await moneyApi.createIncome({
      coa_id: incomeCoaId,
      wallet_coa_id: walletCoaId,
      amount: val,
      income_date: incomeDate,
      note: incomeNote.trim() || undefined,
      recorded_by: recordedBy,
    });
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setIncomeAmount('');
    setIncomeNote('');
    setAddingIncome(false);
    await refreshDashboard();
  };

  const handleConfirmSalary = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseIdrInt(salaryConfirmAmount);
    if (val <= 0 || submittingSalary) return;
    setSubmittingSalary(true);
    setErrorMsg(null);
    const res = await moneyApi.confirmSalary({
      year: targetYear,
      month: targetMonth,
      amount: val,
      received_date: salaryConfirmDate,
      wallet_coa_id: walletCoaId,
    });
    setSubmittingSalary(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setConfirmingSalary(false);
    await refreshDashboard();
  };

  const totalSpentAndBills =
    summary.total_spending + summary.total_bills + summary.total_installments;

  return (
    <div className="flex flex-col gap-4">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-full border border-[#e3dcd5] bg-[#f7f4f1] p-1">
            {(['month', 'week'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`rounded-full px-3.5 py-1 text-[12px] font-medium capitalize transition-all ${
                  period === p
                    ? 'bg-[#281c1d] text-[#fffcfa] shadow-[0_1px_4px_rgba(40,28,29,0.18)]'
                    : 'text-[#6c625f] hover:text-[#281c1d]'
                }`}
              >
                {p === 'month' ? 'Bulan' : 'Minggu'}
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-label="Bulan sebelumnya"
            onClick={() => setMonthOffset((v) => v - 1)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e3dcd5] bg-[#faf8f5] text-[#6c625f] transition-colors hover:bg-[#efeae4]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-[18px] font-semibold text-[#2b1e20]">
            {dashboard?.period?.cycle_label ?? formatDate(viewMonth, { month: 'long', year: 'numeric' })}
          </span>
          <button
            type="button"
            aria-label="Bulan berikutnya"
            onClick={() => setMonthOffset((v) => v + 1)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e3dcd5] bg-[#faf8f5] text-[#6c625f] transition-colors hover:bg-[#efeae4]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          {loading && <span className="text-[11px] text-[#8b817c]">Menyinkronkan...</span>}
        </div>

        {/* Family Portal Scope & Drawer Triggers */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-full border border-[#e3dcd5] bg-[#f7f4f1] p-1">
            {(!authUser || authUser.is_family_admin) && (
              <button
                type="button"
                onClick={() => {
                  setScopeMode('family');
                  setScopeUserId(null);
                }}
                className={`rounded-full px-3 py-1 text-[11.5px] font-medium transition-all ${
                  scopeMode === 'family'
                    ? 'bg-[#281c1d] text-[#fffcfa]'
                    : 'text-[#6c625f] hover:text-[#281c1d]'
                }`}
              >
                Keluarga
              </button>
            )}
            {(dashboard?.family_members ?? []).map((m) => {
              const active = scopeMode === 'person' && scopeUserId === m.id;
              if (authUser && !authUser.is_family_admin && authUser.id !== m.id) return null;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setScopeMode('person');
                    setScopeUserId(m.id);
                    setRecordedBy(m.member_label === 'Istri' ? 'Istri' : 'Suami');
                  }}
                  className={`rounded-full px-3 py-1 text-[11.5px] font-medium transition-all ${
                    active
                      ? 'bg-[#281c1d] text-[#fffcfa]'
                      : 'text-[#6c625f] hover:text-[#281c1d]'
                  }`}
                >
                  {m.name} ({m.member_label})
                </button>
              );
            })}
          </div>

          <a
            href="/glow/login"
            className="rounded-full border border-[#e3dcd5] bg-[#faf8f5] px-3 py-1.5 text-[11.5px] font-medium text-[#6c625f] hover:bg-[#efeae4]"
          >
            {authUser ? 'Ganti Akun' : 'Masuk Portal'}
          </a>

          <button
            type="button"
            onClick={() => setOpeningBalanceModalOpen(true)}
            className="flex items-center gap-1.5 rounded-full border border-[#e3dcd5] bg-[#faf8f5] px-3.5 py-1.5 text-[12px] font-medium text-[#2b1e20] hover:bg-[#efeae4]"
          >
            Saldo Awal
          </button>
          <button
            type="button"
            onClick={() => setCategoriesDrawerOpen(true)}
            className="flex items-center gap-1.5 rounded-full border border-[#e3dcd5] bg-[#faf8f5] px-3.5 py-1.5 text-[12px] font-medium text-[#2b1e20] hover:bg-[#efeae4]"
          >
            <FolderKanban className="h-3.5 w-3.5" />
            Kategori &amp; Anggaran
          </button>
          <button
            type="button"
            onClick={() => setDebtCcDrawerOpen(true)}
            className="flex items-center gap-1.5 rounded-full bg-[#281c1d] px-3.5 py-1.5 text-[12px] font-medium text-[#fffcfa] hover:opacity-90"
          >
            <CreditCard className="h-3.5 w-3.5" />
            Pindah Saldo &amp; Kartu
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-[12.5px] text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Upgraded Hero Section */}
      <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
        {salary?.status === 'PRE_RECORDING' ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#e5ded6] bg-[#faf8f5] px-6 py-8 text-center">
            <p className="text-[15px] font-semibold text-[#2b1e20]">
              {salary?.label ?? 'Sebelum mulai pencatatan'}
            </p>
            <p className="mt-1 text-[12px] text-[#8b817c]">
              Pencatatan keuangan keluarga dimulai pada siklus 28 Des 2026 - 27 Jan 2027.
            </p>
          </div>
        ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_1fr]">
          <div className="flex flex-col justify-between gap-3 border-b border-[#e5ded6] pb-4 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[12px] font-medium text-[#6c625f]">
                  {scopeMode === 'person'
                    ? 'Sisa Dana Aman (sebelum pos Bersama)'
                    : 'Sisa Dana Aman'}
                </p>
                {summary.safe_to_spend < 0 && (
                  <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-[10.5px] font-semibold text-white">
                    Kurang
                  </span>
                )}
              </div>
              <p
                className={`mt-1 text-[30px] font-semibold leading-tight tabular-nums ${
                  summary.safe_to_spend < 0 ? 'text-red-700' : 'text-[#2b1e20]'
                }`}
              >
                {idr(summary.safe_to_spend)}
              </p>
              <p className="mt-1.5 text-[11.5px] text-[#8b817c]">
                Kas {idr(dashboard?.formula?.kas_dan_bank ?? 0)} − Tagihan{' '}
                {idr(dashboard?.formula?.tagihan_belum_dibayar ?? 0)} − Utang CC{' '}
                {idr(dashboard?.formula?.utang_cc_belum_dilunasi ?? 0)} − Sisa Anggaran{' '}
                {idr(dashboard?.formula?.sisa_anggaran ?? 0)} − Kantong{' '}
                {idr(dashboard?.formula?.dana_kantong ?? 0)}
              </p>
              {scopeMode === 'person' && (
                <p className="mt-1 text-[11.5px] font-medium text-[#6c625f]">
                  Referensi Pos Bersama: {idr(dashboard?.formula?.total_pos_bersama ?? 0)}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-[#e5ded6] bg-[#faf8f5] px-3.5 py-2.5">
              <p className="text-[10.5px] font-medium text-[#8b817c]">
                Kekayaan Bersih
              </p>
              <p className="mt-0.5 text-[16px] font-semibold tabular-nums text-[#2b1e20]">
                {idr(summary.net_worth)}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
              <div className="rounded-2xl border border-[#e5ded6] bg-[#faf8f5] px-3.5 py-2.5">
                <p className="text-[10.5px] font-medium text-[#8b817c]">Kantong &amp; Tabungan</p>
                <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#2b1e20]">
                  {idr(summary.total_savings_balance)}
                </p>
                {summary.savings_goal && summary.savings_goal.target_monthly > 0 && (
                  <div className="mt-1.5">
                    <div className="flex justify-between text-[9.5px] text-[#8b817c]">
                      <span>Alokasi bln</span>
                      <span>{summary.savings_goal.progress_percent}%</span>
                    </div>
                    <div className="mt-0.5 h-1 w-full overflow-hidden rounded-full bg-[#e5ded6]">
                      <div
                        className="h-full rounded-full bg-[#3f8f5f]"
                        style={{ width: `${summary.savings_goal.progress_percent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
              <div className="rounded-2xl border border-[#e5ded6] bg-[#faf8f5] px-3.5 py-2.5">
                <p className="text-[10.5px] font-medium text-[#8b817c]">Sisa Kewajiban</p>
                <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#d97736]">
                  {idr(summary.total_all_debt ?? summary.total_remaining_debt)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#e5ded6] bg-[#faf8f5] px-3.5 py-2.5">
                <p className="text-[10.5px] font-medium text-[#8b817c]">Total Pemasukan</p>
                <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#3f8f5f]">
                  {idr(summary.total_income)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#e5ded6] bg-[#faf8f5] px-3.5 py-2.5">
                <p className="text-[10.5px] font-medium text-[#8b817c]">Pengeluaran</p>
                <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#2b1e20]">
                  {idr(summary.total_spending)}
                </p>
              </div>
              <div className="rounded-2xl border border-[#e5ded6] bg-[#faf8f5] px-3.5 py-2.5">
                <p className="text-[10.5px] font-medium text-[#8b817c]">Tagihan &amp; Cicilan</p>
                <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#2b1e20]">
                  {idr(summary.total_bills + summary.total_installments)}
                </p>
              </div>
            </div>

            {/* Ringkasan Statistik Anggaran & Komitmen (dari Master Kategori) */}
            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#e5ded6] bg-[#faf8f5] px-4 py-2.5 sm:grid-cols-5">
              <div>
                <p className="text-[10px] text-[#8b817c]">Saldo Dompet &amp; Kas</p>
                <p className="text-[12.5px] font-semibold tabular-nums text-[#2b1e20]">
                  {idr(summary.total_liquid_assets ?? summary.total_savings_balance)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-[#8b817c]">Anggaran Pengeluaran</p>
                <p className="text-[12.5px] font-semibold tabular-nums text-[#2b1e20]">
                  {idr(summary.total_expense_budget ?? 0)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-[#8b817c]">Alokasi Kantong</p>
                <p className="text-[12.5px] font-semibold tabular-nums text-[#2b1e20]">
                  {idr(summary.total_savings_target ?? 0)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-[#8b817c]">Total Komitmen Bulanan</p>
                <p className="text-[12.5px] font-semibold tabular-nums text-[#2b1e20]">
                  {idr(summary.total_monthly_commitment ?? 0)}
                </p>
              </div>
              <div>
                <p className="text-[10px] text-[#8b817c]">Sisa Pemasukan Bebas</p>
                <p
                  className={`text-[12.5px] font-semibold tabular-nums ${
                    (summary.remaining_after_commitment ?? 0) < 0
                      ? 'text-red-600'
                      : 'text-[#3f8f5f]'
                  }`}
                >
                  {idr(summary.remaining_after_commitment ?? 0)}
                </p>
              </div>
            </div>

            {/* Allocation Bar */}
            {summary.total_income > 0 && (
              <div className="flex flex-col gap-1.5">
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#e5ded6]">
                  {(dashboard?.category_allocations ?? []).map((cat, idx) => (
                    <div
                      key={cat.coa_id}
                      style={{
                        width: `${Math.min(100, (cat.amount / summary.total_income) * 100)}%`,
                        backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
                      }}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  {(dashboard?.category_allocations ?? []).map((cat, idx) => (
                    <span
                      key={cat.coa_id}
                      className="flex items-center gap-1.5 text-[10.5px] text-[#6c625f]"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
                        }}
                      />
                      {cat.name} {idr(cat.amount)}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        )}
      </section>

      {/* Ringkasan Pengelola Keluarga (tampil hanya di Tab Keluarga) */}
      {scopeMode === 'family' && (dashboard?.member_cards ?? []).length > 0 && (
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(dashboard?.member_cards ?? []).map((mc) => (
            <button
              key={mc.id}
              type="button"
              onClick={() => {
                setScopeMode('person');
                setScopeUserId(mc.id);
                setRecordedBy(mc.member_label === 'Istri' ? 'Istri' : 'Suami');
              }}
              className="flex flex-col gap-2 rounded-[20px] border border-[#e5ded6] bg-[#faf8f5] p-4 text-left transition-colors hover:border-[#281c1d] hover:bg-white"
            >
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-semibold text-[#2b1e20]">{mc.name}</span>
                <span className="rounded-full bg-[#efeae4] px-2.5 py-0.5 text-[10.5px] font-medium text-[#6c625f]">
                  {mc.member_label}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[11px]">
                <div>
                  <p className="text-[#8b817c]">Dana Dikelola</p>
                  <p className="font-semibold tabular-nums text-[#2b1e20]">
                    {idr(mc.total_liquid_assets)}
                  </p>
                </div>
                <div>
                  <p className="text-[#8b817c]">Anggaran</p>
                  <p className="font-semibold tabular-nums text-[#2b1e20]">
                    {idr(mc.total_expense_budget)}
                  </p>
                </div>
                <div>
                  <p className="text-[#8b817c]">Sisa Aman</p>
                  <div className="flex items-center gap-1.5">
                    <p
                      className={`font-semibold tabular-nums ${
                        mc.safe_to_spend < 0 ? 'text-red-700' : 'text-[#3f8f5f]'
                      }`}
                    >
                      {idr(mc.safe_to_spend)}
                    </p>
                    {mc.safe_to_spend < 0 && (
                      <span className="rounded-full bg-red-600 px-1.5 py-0.5 text-[9.5px] font-semibold text-white">
                        Kurang
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </section>
      )}

      {/* 3-Column Glow Layout */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
        {/* Column 1: Spending (Gross + Promo) & Category Breakdown */}
        <div className="flex flex-col gap-4">
          <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-[#2b1e20]">Catat Pengeluaran</h2>
              <span className="text-[12px] font-medium tabular-nums text-[#8b817c]">
                {idr(summary.total_spending)}
              </span>
            </div>

            <form onSubmit={handleSubmitExpense} className="mt-3 flex flex-col gap-2.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={grossInput}
                  onChange={(e) => setGrossInput(e.target.value)}
                  placeholder="Nominal Asli (Rp)"
                  className="w-36 rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
                />
                <input
                  type="text"
                  value={expenseNote}
                  onChange={(e) => setExpenseNote(e.target.value)}
                  placeholder="Catatan (mis. Beras 4x5kg)"
                  className="min-w-0 flex-1 rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none focus:border-[#281c1d]"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setHasPromo((v) => !v)}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-medium transition-all ${
                    hasPromo
                      ? 'bg-emerald-700 text-white'
                      : 'border border-[#e3dcd5] bg-[#faf8f5] text-[#4a413e] hover:bg-[#efeae4]'
                  }`}
                >
                  <Tag className="h-3 w-3" />
                  {hasPromo ? 'Promo / Diskon Aktif' : '+ Ada Promo / Diskon?'}
                </button>
                <input
                  type="date"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-[12px] text-[#2b1e20] outline-none focus:border-[#281c1d]"
                />
              </div>

              {hasPromo && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={discountInput}
                      onChange={(e) => setDiscountInput(e.target.value)}
                      placeholder="Nominal Diskon (Rp)"
                      className="w-40 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-[12px] tabular-nums text-[#2b1e20] outline-none"
                    />
                    <div className="text-[11px] text-emerald-900">
                      <p>
                        Kas Keluar: <strong>{idr(netCashPreview)}</strong>
                      </p>
                      <p>
                        Diskon Diakui: <strong>{idr(parsedDiscount)}</strong>
                      </p>
                    </div>
                  </div>
                  {discountInvalid && (
                    <p className="mt-1 text-[11px] text-red-600">
                      Diskon tidak boleh melebihi nominal asli.
                    </p>
                  )}
                </div>
              )}

              <select
                value={walletCoaId}
                onChange={(e) => setWalletCoaId(e.target.value)}
                className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12px] text-[#2b1e20] outline-none"
              >
                {assetCoas.map((c) => (
                  <option key={c.id} value={c.id}>
                    Sumber Dana: {c.name}
                  </option>
                ))}
              </select>

              {(() => {
                const filtered = expenseCoas.filter((c) => c.id !== 'coa_12' && c.id !== 'coa_19');
                const renderPill = (c: (typeof filtered)[number], idx: number) => {
                  const active = expenseCoaId === c.id;
                  const dotColor = c.color_hex || CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
                  return (
                    <button
                      key={c.id}
                      type="button"
                      title={c.parent_name ? `${c.parent_name} · ${c.name}` : c.name}
                      onClick={() => setExpenseCoaId(c.id)}
                      className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-medium transition-all ${
                        active
                          ? 'bg-[#281c1d] text-[#fffcfa] shadow-[0_1px_4px_rgba(40,28,29,0.18)]'
                          : 'border border-[#e3dcd5] bg-[#faf8f5] text-[#4a413e] hover:bg-[#efeae4]'
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: dotColor }}
                      />
                      {c.parent_name ? `${c.parent_name} · ${c.name}` : c.name}
                    </button>
                  );
                };

                if (scopeMode === 'person') {
                  const personal = filtered.filter((c) => !c.is_family_budget);
                  const shared = filtered.filter((c) => c.is_family_budget);
                  return (
                    <div className="flex flex-col gap-2">
                      {personal.length > 0 && (
                        <div>
                          <p className="mb-1 text-[10.5px] font-semibold uppercase tracking-wide text-[#8b817c]">
                            Kategori Pribadi
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {personal.map(renderPill)}
                          </div>
                        </div>
                      )}
                      {shared.length > 0 && (
                        <div>
                          <p className="mb-1 text-[10.5px] font-semibold uppercase tracking-wide text-[#8b817c]">
                            Kategori Bersama
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {shared.map(renderPill)}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {filtered.map(renderPill)}
                  </div>
                );
              })()}

              <button
                type="submit"
                disabled={submittingExpense || discountInvalid || parsedGross <= 0}
                className="w-full rounded-xl bg-[#281c1d] py-2.5 text-[13px] font-semibold text-[#fffcfa] transition-transform hover:scale-[1.01] disabled:opacity-50"
              >
                {submittingExpense ? 'Menyimpan...' : `Simpan Pengeluaran (${recordedBy})`}
              </button>
            </form>

            {/* Recent Transactions */}
            <div className="mt-4 border-t border-[#e5ded6] pt-3">
              <p className="mb-2 text-[12px] font-semibold text-[#2b1e20]">Jurnal Bulan Ini</p>
              {(dashboard?.recent_transactions ?? []).length === 0 ? (
                <p className="text-[12px] text-[#8b817c]">Belum ada transaksi bulan ini.</p>
              ) : (
                <ul className="divide-y divide-[#ede7e0]/80">
                  {(dashboard?.recent_transactions ?? []).slice(0, 6).map((tx) => (
                    <li
                      key={tx.id}
                      className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-medium text-[#2b1e20]">
                          {tx.description}
                        </p>
                        <p className="text-[10.5px] text-[#a09690]">
                          {tx.category_name} · {formatDateShort(tx.date)}
                          {tx.recorded_by ? ` · ${tx.recorded_by}` : ''}
                        </p>
                      </div>
                      <span className="text-[12.5px] font-semibold tabular-nums text-[#2b1e20]">
                        {idr(tx.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>

        {/* Column 2: Active Bills & Installments */}
        <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-[#2b1e20]">Tagihan & Cicilan</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBillsDrawerOpen(true)}
                className="text-[11.5px] font-medium text-[#6c625f] underline hover:text-[#2b1e20]"
              >
                Lihat Semua
              </button>
              <button
                type="button"
                onClick={() => setAddingBill((v) => !v)}
                aria-label="Tambah Tagihan"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#281c1d] text-[#fffcfa] transition-transform hover:scale-105"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {addingBill && (
            <form
              onSubmit={handleSubmitBill}
              className="mt-3 flex flex-col gap-2.5 rounded-2xl border border-[#e2dad1] bg-[#faf8f5] p-3.5"
            >
              <div className="flex gap-1 rounded-full border border-[#e3dcd5] bg-white p-0.5">
                {([
                  { id: 'RECURRING_BILL', label: 'Tagihan Rutin' },
                  { id: 'INSTALLMENT', label: 'Cicilan' },
                ] as const).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setBillKind(m.id)}
                    className={`flex-1 rounded-full py-1 text-[11px] font-medium transition-all ${
                      billKind === m.id
                        ? 'bg-[#281c1d] text-[#fffcfa]'
                        : 'text-[#6c625f] hover:text-[#281c1d]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {billKind === 'RECURRING_BILL' ? (
                <>
                  <input
                    type="text"
                    value={billTitle}
                    onChange={(e) => setBillTitle(e.target.value)}
                    placeholder="Nama tagihan (mis. Listrik PLN)"
                    autoFocus
                    className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none focus:border-[#281c1d]"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={billAmount}
                      onChange={(e) => setBillAmount(e.target.value)}
                      placeholder="Nominal Rp"
                      className="w-28 rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
                    />
                    <input
                      type="date"
                      value={billDue}
                      onChange={(e) => setBillDue(e.target.value)}
                      className="min-w-0 flex-1 rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none focus:border-[#281c1d]"
                    />
                  </div>
                  <select
                    value={billCoaId}
                    onChange={(e) => setBillCoaId(e.target.value)}
                    className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none"
                  >
                    {expenseCoas.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <>
                  <input
                    type="text"
                    value={billTitle}
                    onChange={(e) => setBillTitle(e.target.value)}
                    placeholder="mis. Cicilan Bank Mega"
                    autoFocus
                    className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none focus:border-[#281c1d]"
                  />

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#6c625f]">Mode Hitung</span>
                    <div className="flex gap-1 rounded-full border border-[#e3dcd5] bg-white p-0.5">
                      {([
                        { id: 'PER_MONTH', label: 'Per Bulan' },
                        { id: 'TOTAL', label: 'Total Hutang' },
                      ] as const).map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setInstInputMode(mode.id)}
                          className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium transition-all ${
                            instInputMode === mode.id
                              ? 'bg-[#281c1d] text-[#fffcfa]'
                              : 'text-[#6c625f]'
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={billAmount}
                      onChange={(e) => setBillAmount(e.target.value)}
                      placeholder={
                        instInputMode === 'PER_MONTH'
                          ? 'Cicilan / bln (Rp)'
                          : 'Total Sisa Hutang (Rp)'
                      }
                      className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
                    />
                    <input
                      type="number"
                      min={1}
                      max={120}
                      value={instRemainingMonths}
                      onChange={(e) => {
                        const m = Math.max(1, Number(e.target.value) || 1);
                        setInstRemainingMonths(m);
                        setInstEndPeriod(addMonthsPeriod(instStartPeriod, m - 1));
                      }}
                      placeholder="Sisa Bulan"
                      className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-0.5 text-[10px] text-[#8b817c]">
                      Mulai Bulan
                      <input
                        type="month"
                        value={instStartPeriod}
                        onChange={(e) => {
                          const sp = e.target.value;
                          setInstStartPeriod(sp);
                          setInstEndPeriod(addMonthsPeriod(sp, instRemainingMonths - 1));
                        }}
                        className="rounded-xl border border-[#dfd7cf] bg-white px-2 py-1 text-[11px] text-[#2b1e20] outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-0.5 text-[10px] text-[#8b817c]">
                      Sampai Bulan
                      <input
                        type="month"
                        value={instEndPeriod}
                        onChange={(e) => {
                          const ep = e.target.value;
                          setInstEndPeriod(ep);
                          setInstRemainingMonths(diffMonthsInclusive(instStartPeriod, ep));
                        }}
                        className="rounded-xl border border-[#dfd7cf] bg-white px-2 py-1 text-[11px] text-[#2b1e20] outline-none"
                      />
                    </label>
                  </div>

                  {parseIdrInt(billAmount) > 0 && (
                    <p className="rounded-xl bg-[#efeae4] px-2.5 py-1.5 text-[11px] text-[#4a413e]">
                      {instInputMode === 'PER_MONTH' ? (
                        <>
                          Total sisa hutang:{' '}
                          <strong>
                            {idr(parseIdrInt(billAmount) * instRemainingMonths)} ({instRemainingMonths} bulan lagi)
                          </strong>
                        </>
                      ) : (
                        <>
                          Cicilan per bulan:{' '}
                          <strong>
                            {idr(Math.ceil(parseIdrInt(billAmount) / instRemainingMonths))} / bln
                          </strong>
                        </>
                      )}
                    </p>
                  )}

                  <label className="flex flex-col gap-0.5 text-[10px] text-[#8b817c]">
                    Tgl Jatuh Tempo (tiap bulan)
                    <input
                      type="number"
                      min={1}
                      max={31}
                      value={instDueDay}
                      onChange={(e) =>
                        setInstDueDay(Math.min(31, Math.max(1, Number(e.target.value) || 1)))
                      }
                      className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-[11px] tabular-nums text-[#2b1e20] outline-none"
                    />
                  </label>
                </>
              )}

              <div className="flex justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setAddingBill(false)}
                  className="rounded-lg px-2.5 py-1 text-xs font-medium text-[#7b706b] hover:bg-[#ece6e0]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#281c1d] px-3 py-1 text-xs font-medium text-[#fffcfa]"
                >
                  Simpan
                </button>
              </div>
            </form>
          )}

          {(dashboard?.active_bills_and_installments ?? []).length === 0 ? (
            <p className="mt-3 text-[12px] text-[#8b817c]">
              Tidak ada tagihan atau cicilan aktif bulan ini.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[#ede7e0]/80">
              {(dashboard?.active_bills_and_installments ?? []).map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-medium text-[#2b1e20]">{b.title}</p>
                    <p className="text-[10.5px] text-[#a09690]">
                      {b.installment_kind === 'EXTERNAL_INSTALLMENT'
                        ? 'Cicilan Bank'
                        : b.kind === 'INSTALLMENT'
                          ? 'Cicilan Tabungan'
                          : 'Tagihan'}{' '}
                      · {formatDateShort(b.due_date)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[12.5px] font-semibold tabular-nums text-[#2b1e20]">
                      {idr(b.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingBillItem(b)}
                      aria-label={`Edit ${b.title}`}
                      className="rounded-lg p-1 text-[#8b817c] hover:bg-[#efeae4] hover:text-[#2b1e20]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteBill(b)}
                      aria-label={`Hapus ${b.title}`}
                      className="rounded-lg p-1 text-[#8b817c] hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayingItem(b)}
                      className="rounded-lg bg-[#281c1d] px-2.5 py-1 text-[11px] font-medium text-[#fffcfa] hover:opacity-90"
                    >
                      Bayar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Column 3: Pemasukan Aktual + Proyeksi Keuangan Terpisah */}
        <div className="flex flex-col gap-4">
          <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-semibold text-[#2b1e20]">Pemasukan</h2>
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-medium tabular-nums text-[#3f8f5f]">
                  {idr(summary.actual_income ?? summary.total_income)}
                </span>
                <button
                  type="button"
                  onClick={() => setAddingIncome((v) => !v)}
                  aria-label="Tambah Pemasukan"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#281c1d] text-[#fffcfa] transition-transform hover:scale-105"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {addingIncome && (
              <form
                onSubmit={handleSubmitIncome}
                className="mt-3 flex flex-col gap-2 rounded-2xl border border-[#e2dad1] bg-[#faf8f5] p-3"
              >
                <select
                  value={incomeCoaId}
                  onChange={(e) => setIncomeCoaId(e.target.value)}
                  className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none"
                >
                  {(incomeCoas.length > 0 ? incomeCoas : [{ id: 'coa_03', name: 'Pendapatan Lainnya' }]).map(
                    (c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ),
                  )}
                </select>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={incomeAmount}
                    onChange={(e) => setIncomeAmount(e.target.value)}
                    placeholder="Nominal Rp"
                    className="w-28 rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs tabular-nums text-[#2b1e20] outline-none"
                  />
                  <input
                    type="text"
                    value={incomeNote}
                    onChange={(e) => setIncomeNote(e.target.value)}
                    placeholder="Sumber / catatan"
                    className="min-w-0 flex-1 rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none"
                  />
                </div>
                <input
                  type="date"
                  value={incomeDate}
                  onChange={(e) => setIncomeDate(e.target.value)}
                  className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none"
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAddingIncome(false)}
                    className="rounded-lg px-2.5 py-1 text-xs font-medium text-[#7b706b] hover:bg-[#ece6e0]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#281c1d] px-3 py-1 text-xs font-medium text-[#fffcfa]"
                  >
                    Tambah
                  </button>
                </div>
              </form>
            )}

            {(dashboard?.income_breakdown ?? []).length === 0 ? (
              <p className="mt-3 text-[12px] text-[#8b817c]">
                Belum ada pemasukan tercatat di bulan ini.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#ede7e0]/80">
                {(dashboard?.income_breakdown ?? []).map((inc) => {
                  const isProjected = inc.source.includes('(Proyeksi)');
                  return (
                    <li
                      key={inc.source}
                      className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span
                          className={`truncate text-[12.5px] font-medium ${
                            isProjected ? 'text-[#8b817c]' : 'text-[#2b1e20]'
                          }`}
                        >
                          {inc.source.replace(' (Proyeksi)', '')}
                        </span>
                        {isProjected && (
                          <span className="shrink-0 rounded-full bg-[#efeae4] px-2 py-0.5 text-[9.5px] font-medium text-[#8b817c]">
                            Proyeksi
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-[12.5px] font-semibold tabular-nums ${
                          isProjected ? 'text-[#8b817c]' : 'text-[#3f8f5f]'
                        }`}
                      >
                        {idr(inc.amount)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Separate Proyeksi Keuangan Card */}
          <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-[#3f8f5f]" />
                <h2 className="text-[15px] font-semibold text-[#2b1e20]">Proyeksi Keuangan</h2>
              </div>
              <button
                type="button"
                onClick={() => setSalaryDrawerOpen(true)}
                className="text-[11.5px] font-medium text-[#6c625f] underline hover:text-[#2b1e20]"
              >
                Timeline
              </button>
            </div>

            {salary && (
              <div className="mt-3 rounded-2xl border border-[#e5ded6] bg-[#faf8f5] p-3.5">
                {salary.status === 'PRE_RECORDING' ? (
                  <div className="rounded-xl border border-[#e5ded6] bg-white px-3 py-3 text-center text-[12px] font-medium text-[#6c625f]">
                    {salary.label ?? 'Sebelum mulai pencatatan'}
                  </div>
                ) : (
                  <>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-medium text-[#6c625f]">
                    Pendapatan Tetap ({salary.status === 'POSTED' ? 'Tercatat' : 'Proyeksi'})
                  </span>
                  <span className="text-[13px] font-semibold tabular-nums text-[#2b1e20]">
                    {idr(dashboard?.projection?.projected_fixed_income ?? salary.amount)}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-[#6c625f]">
                  <span>Anggaran + Tagihan + Kantong</span>
                  <span className="tabular-nums text-[#2b1e20]">
                    −
                    {idr(
                      (dashboard?.projection?.planned_expense_budget ?? 0) +
                        (dashboard?.projection?.planned_bills_and_installments ?? 0) +
                        (dashboard?.projection?.planned_savings_allocation ?? 0),
                    )}
                  </span>
                </div>
                {(dashboard?.projection?.planned_transfer_net ?? 0) !== 0 && (
                  <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-[#6c625f]">
                    <span>Rencana Transfer Nafkah</span>
                    <span
                      className={`tabular-nums font-medium ${
                        (dashboard?.projection?.planned_transfer_net ?? 0) < 0
                          ? 'text-red-700'
                          : 'text-[#3f8f5f]'
                      }`}
                    >
                      {(dashboard?.projection?.planned_transfer_net ?? 0) > 0 ? '+' : ''}
                      {idr(dashboard?.projection?.planned_transfer_net ?? 0)}
                    </span>
                  </div>
                )}
                <div className="mt-2 flex items-center justify-between border-t border-[#ede7e0] pt-2">
                  <span className="text-[12px] font-semibold text-[#2b1e20]">
                    {scopeMode === 'person'
                      ? 'Proyeksi Sisa (sebelum pos Bersama)'
                      : 'Proyeksi Sisa Bulan'}
                  </span>
                  <strong
                    className={`text-[14px] tabular-nums ${
                      (dashboard?.projection?.projected_net_surplus ?? 0) < 0
                        ? 'text-red-600'
                        : 'text-[#3f8f5f]'
                    }`}
                  >
                    {idr(dashboard?.projection?.projected_net_surplus ?? 0)}
                  </strong>
                </div>
                {scopeMode === 'person' && (
                  <p className="mt-1 text-[11px] text-[#8b817c]">
                    Referensi Pos Bersama: {idr(dashboard?.formula?.total_pos_bersama ?? 0)}
                  </p>
                )}

                {(dashboard?.planned_transfers?.length ?? 0) > 0 && (
                  <div className="mt-2.5 space-y-1.5 border-t border-[#ede7e0] pt-2.5">
                    <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#8b817c]">
                      Rencana Transfer Internal
                    </p>
                    {(dashboard?.planned_transfers ?? []).map((pt) => (
                      <div
                        key={pt.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#e5ded6] bg-white px-2.5 py-1.5 text-[11.5px]"
                      >
                        <div className="min-w-0">
                          <span className="font-medium text-[#2b1e20]">{pt.title}</span>
                          <span className="ml-1 text-[#8b817c]">→ {pt.target_coa_name}</span>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <span className="tabular-nums font-semibold text-[#2b1e20]">
                            {idr(pt.amount)}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                              pt.status === 'sudah ditransfer'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-800'
                            }`}
                          >
                            {pt.status}
                          </span>
                          {pt.status === 'belum ditransfer' && (() => {
                            const srcBalance = assetCoas.find((c) => c.id === pt.source_coa_id)?.balance;
                            const insufficient =
                              srcBalance !== undefined && srcBalance < pt.amount;
                            return (
                              <button
                                type="button"
                                title={
                                  insufficient
                                    ? `Saldo rekening sumber tidak mencukupi (tersedia ${idr(srcBalance ?? 0)})`
                                    : undefined
                                }
                                disabled={executingTransferId === pt.id || insufficient}
                                onClick={async () => {
                                  if (executingTransferId || insufficient) return;
                                  setExecutingTransferId(pt.id);
                                  setErrorMsg(null);
                                  const res = await moneyApi.executePlannedTransfer({
                                    plan_id: pt.id,
                                    period_key: dashboard?.period.period_key ?? salary.period_key,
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
                                className="rounded-full bg-[#281c1d] px-2.5 py-0.5 text-[10px] font-semibold text-[#fffcfa] hover:opacity-90 disabled:opacity-50"
                              >
                                {executingTransferId === pt.id
                                  ? 'Proses...'
                                  : insufficient
                                    ? 'Saldo Kurang'
                                    : 'Transfer'}
                              </button>
                            );
                          })()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {salary.status === 'PROJECTED' && !confirmingSalary && (
                  <button
                    type="button"
                    onClick={() => {
                      setSalaryConfirmAmount(String(salary.amount));
                      setSalaryConfirmDate(toGlowDateKey(GLOW_TODAY));
                      setConfirmingSalary(true);
                    }}
                    className="mt-3 w-full rounded-xl bg-[#281c1d] py-2 text-[12px] font-semibold text-[#fffcfa] hover:opacity-90"
                  >
                    Konfirmasi Gaji Masuk
                  </button>
                )}

                {salary.status === 'PROJECTED' && confirmingSalary && (
                  <form
                    onSubmit={handleConfirmSalary}
                    className="mt-3 flex flex-col gap-2 rounded-xl border border-[#dfd7cf] bg-white p-2.5"
                  >
                    <input
                      type="text"
                      value={salaryConfirmAmount}
                      onChange={(e) => setSalaryConfirmAmount(e.target.value)}
                      placeholder="Nominal Rp"
                      required
                      className="rounded-lg border border-[#dfd7cf] px-2.5 py-1.5 text-[12px] tabular-nums text-[#2b1e20] outline-none"
                    />
                    <input
                      type="date"
                      value={salaryConfirmDate}
                      onChange={(e) => setSalaryConfirmDate(e.target.value)}
                      required
                      className="rounded-lg border border-[#dfd7cf] px-2.5 py-1.5 text-[12px] text-[#2b1e20] outline-none"
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmingSalary(false)}
                        className="rounded-lg px-2.5 py-1 text-[11.5px] text-[#6c625f] hover:bg-[#efeae4]"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={submittingSalary}
                        className="rounded-lg bg-[#281c1d] px-3 py-1 text-[11.5px] font-medium text-[#fffcfa] disabled:opacity-50"
                      >
                        {submittingSalary ? 'Menyimpan...' : 'Simpan'}
                      </button>
                    </div>
                  </form>
                )}
                  </>
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Dedicated Collapsible Section: Kartu Kredit (Uang Panas) */}
      <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-4 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-amber-600" />
            <h2 className="text-[14px] font-semibold text-[#2b1e20]">
              Kartu Kredit (Uang Panas)
            </h2>
            <span className="rounded-full bg-[#efeae4] px-2.5 py-0.5 text-[10.5px] text-[#6c625f]">
              Terpisah dari Net Worth &amp; Safe-to-Spend
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCreditCardSection((v) => !v)}
              className="rounded-full border border-[#e3dcd5] bg-[#faf8f5] px-3 py-1 text-[11.5px] font-medium text-[#4a413e] hover:bg-[#efeae4]"
            >
              {showCreditCardSection ? 'Sembunyikan Rincian' : 'Tampilkan Rincian'}
            </button>
            {showCreditCardSection && (
              <button
                type="button"
                onClick={() => setDebtCcDrawerOpen(true)}
                className="rounded-full bg-[#281c1d] px-3 py-1 text-[11.5px] font-medium text-[#fffcfa] hover:opacity-90"
              >
                Putar Limit Kartu
              </button>
            )}
          </div>
        </div>

        {showCreditCardSection && (
          <div className="mt-3 grid grid-cols-2 gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/60 p-4 sm:grid-cols-4">
            <div>
              <p className="text-[10.5px] text-amber-800">Limit Terpakai</p>
              <p className="mt-0.5 text-[16px] font-semibold tabular-nums text-amber-950">
                {idr(hotMoney.used_balance)}
              </p>
            </div>
            <div>
              <p className="text-[10.5px] text-amber-800">Sisa Limit Tersedia</p>
              <p className="mt-0.5 text-[16px] font-semibold tabular-nums text-emerald-800">
                {idr(hotMoney.available_limit)}
              </p>
            </div>
            <div>
              <p className="text-[10.5px] text-amber-800">Total Plafon Limit</p>
              <p className="mt-0.5 text-[16px] font-semibold tabular-nums text-amber-950">
                {idr(hotMoney.total_limit)}
              </p>
            </div>
            <div>
              <p className="text-[10.5px] text-amber-800">Jatuh Tempo Berikutnya</p>
              <p className="mt-0.5 text-[14px] font-semibold text-amber-950">
                {formatDateShort(hotMoney.next_due_date)}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Slide-Over Drawers */}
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
        recordedBy={recordedBy}
        onPaid={() => void refreshDashboard()}
      />
      <EditBillModal
        key={editingBillItem?.id ?? 'edit-closed'}
        item={editingBillItem}
        onClose={() => setEditingBillItem(null)}
        expenseCoas={expenseCoas}
        onSaved={() => void refreshDashboard()}
      />
    </div>
  );
}
