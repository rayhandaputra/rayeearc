import { useState } from 'react';
import {
  Bot,
  CalendarCog,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Eye,
  EyeOff,
  Flame,
  History,
  NotebookPen,
  PieChart,
  Plus,
  Receipt,
  RefreshCw,
  Search,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import type { TvBillItem, TvFamilyHealthPayload } from './tv-health-types';
import {
  formatActorDisplayName,
  formatIdr,
  getBillOwnerText,
  isBillPaid,
  parseDueDateBadge,
} from './format';

interface MobileMoneyOverviewTabProps {
  data: TvFamilyHealthPayload;
  hideAmounts: boolean;
  loading: boolean;
  cycleLabel: string;
  onPrevCycle: () => void;
  onNextCycle: () => void;
  onTogglePrivacy: () => void;
  onRefresh: () => void;
  onGoToTab: (tab: 'bills' | 'budgets' | 'projection' | 'members') => void;
  onSelectBill: (bill: TvBillItem) => void;
  onQuickRecord: () => void;
  onAddArrears: () => void;
  onOpenOpeningBalance: () => void;
  onOpenDebtCc: () => void;
  onOpenSalary: () => void;
  onOpenAgent: () => void;
  onOpenNotes: () => void;
  onOpenDetails: () => void;
  onConfirmSalary?: (amount: number, date: string) => Promise<void>;
  confirmingSalary?: boolean;
  defaultSalaryDate: string;
}

export function MobileMoneyOverviewTab({
  data,
  hideAmounts,
  loading,
  cycleLabel,
  onPrevCycle,
  onNextCycle,
  onTogglePrivacy,
  onRefresh,
  onGoToTab,
  onSelectBill,
  onQuickRecord,
  onAddArrears,
  onOpenOpeningBalance,
  onOpenDebtCc,
  onOpenSalary,
  onOpenAgent,
  onOpenNotes,
  onOpenDetails,
  onConfirmSalary,
  confirmingSalary = false,
  defaultSalaryDate,
}: MobileMoneyOverviewTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [rightTab, setRightTab] = useState<'bills' | 'activities'>('bills');
  const [billFilter, setBillFilter] = useState<string>('FAMILY');
  const [salaryInput, setSalaryInput] = useState<string>(
    data.salary?.amount > 0 ? String(data.salary.amount) : '',
  );
  const [salaryDate, setSalaryDate] = useState<string>(defaultSalaryDate);

  const isSalaryConfirmed = ['RECEIVED', 'CONFIRMED', 'POSTED'].includes(data.salary?.status);
  const isPreRecording = data.salary?.status === 'PRE_RECORDING';
  const isSalaryProjected = (data.salary?.amount ?? 0) > 0 && !isSalaryConfirmed && !isPreRecording;

  const totalBudgetAll =
    data.summary.total_expense_budget > 0
      ? data.summary.total_expense_budget
      : data.budget_allocations.reduce((s, b) => s + b.budget, 0);
  const totalSavingsTarget =
    data.salary_metrics?.total_savings_target ?? data.summary.total_savings_target ?? 0;
  const totalBudgetAndSavings = totalBudgetAll + totalSavingsTarget;
  const spendPct =
    totalBudgetAll > 0 ? Math.min(999, Math.round((data.summary.total_spending / totalBudgetAll) * 100)) : 0;

  const familyBillsOnly = data.active_bills.filter((b) => !b.holder_user_id);
  const totalBillsPlanned =
    data.summary.total_bills + data.summary.total_installments > 0
      ? data.summary.total_bills + data.summary.total_installments
      : familyBillsOnly.reduce((s, b) => s + (b.original_amount ?? b.amount), 0);

  const heroAmt = isSalaryProjected
    ? (data.salary_metrics?.remaining_from_salary_only ?? data.projection?.projected_net_surplus ?? 0)
    : data.summary.safe_to_spend;
  const isHeroNegative = heroAmt < 0;

  const extraInc = data.salary_metrics?.extra_income ?? 0;
  const members = data.actors.filter((a) => a.id !== 'FAMILY');
  const nextMonthProj = (data.monthly_projection ?? []).find((p) => p.relation === 'FUTURE');
  const hasSalaryRaise = nextMonthProj?.notes.some((n) => n.toLowerCase().includes('naik gaji'));

  const q = searchQuery.trim().toLowerCase();
  const filteredBills = data.active_bills.filter((b) => {
    const matchOwner =
      billFilter === 'ALL'
        ? true
        : billFilter === 'FAMILY'
          ? !b.holder_user_id
          : b.holder_user_id === billFilter || b.executor_user_id === billFilter;
    if (!matchOwner) return false;
    if (!q) return true;
    return (
      b.title.toLowerCase().includes(q) ||
      (b.executor_label ?? '').toLowerCase().includes(q)
    );
  });
  const filteredUnpaidTotal = filteredBills
    .filter((b) => !isBillPaid(b))
    .reduce((s, b) => s + b.amount, 0);
  const filteredUnpaidCount = filteredBills.filter((b) => !isBillPaid(b)).length;

  const quickActions = [
    { label: 'Catat', icon: Plus, onClick: onQuickRecord, primary: true },
    { label: 'Nunggak', icon: Flame, onClick: onAddArrears },
    { label: 'Saldo', icon: Wallet, onClick: onOpenOpeningBalance },
    { label: 'CC', icon: CreditCard, onClick: onOpenDebtCc },
    { label: 'Gaji', icon: CalendarCog, onClick: onOpenSalary },
    { label: 'Ide', icon: NotebookPen, onClick: onOpenNotes },
    { label: 'Rincian', icon: History, onClick: onOpenDetails },
  ];

  return (
    <div className="flex flex-col gap-4 pb-6">
      {/* Lush Deep Forest-Green Curved Header (Careem-style) */}
      <section className="rounded-b-[28px] bg-gradient-to-br from-[#0d4d38] via-[#073a2b] to-[#02231a] px-4 pt-5 pb-5 text-white shadow-[0_10px_28px_rgba(2,44,34,0.18)]">
        {/* Greeting + Cycle Selector */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11.5px] font-medium text-emerald-100/80">Selamat datang,</p>
            <h1 className="text-[22px] font-extrabold leading-tight tracking-tight text-white">
              Keluarga
            </h1>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <div className="flex items-center gap-1 rounded-full bg-white/15 px-1.5 py-1 backdrop-blur-sm">
              <button
                type="button"
                aria-label="Siklus sebelumnya"
                onClick={onPrevCycle}
                className="flex h-6 w-6 items-center justify-center rounded-full text-emerald-50 hover:bg-white/15"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="max-w-[132px] truncate px-1 text-[11px] font-semibold text-white">
                {cycleLabel}
              </span>
              <button
                type="button"
                aria-label="Siklus berikutnya"
                onClick={onNextCycle}
                className="flex h-6 w-6 items-center justify-center rounded-full text-emerald-50 hover:bg-white/15"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={hideAmounts ? 'Tampilkan angka' : 'Sembunyikan angka'}
                onClick={onTogglePrivacy}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-emerald-50 hover:bg-white/25"
              >
                {hideAmounts ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                aria-label="Tarik data terbaru"
                onClick={onRefresh}
                disabled={loading}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-emerald-50 hover:bg-white/25 disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Search / Ask AI Pill Bar */}
        <div className="mt-4 flex items-center gap-2 rounded-full bg-white px-3.5 py-2 shadow-sm">
          <Search className="h-4 w-4 shrink-0 text-[#6b7280]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !q) onOpenAgent();
            }}
            placeholder="Cari tagihan, PJ, atau tanya AI..."
            className="min-w-0 flex-1 bg-transparent text-[13px] text-[#111827] placeholder-[#9ca3af] outline-none"
          />
          <button
            type="button"
            onClick={onOpenAgent}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e6f7ee] px-2.5 py-1 text-[11px] font-bold text-[#065f46]"
          >
            <Bot className="h-3.5 w-3.5" />
            AI
          </button>
        </div>

        {/* Split 2-Column White Status Card */}
        <div className="mt-3 grid grid-cols-2 divide-x divide-[#e5e7eb] rounded-[20px] bg-white px-1 py-3 text-[#111827] shadow-md">
          <button
            type="button"
            onClick={onOpenDetails}
            className="flex items-center gap-2.5 px-3 text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e6f7ee] text-[#065f46]">
              <Wallet className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-[10px] font-medium text-[#6b7280]">
                {isSalaryProjected ? 'Proyeksi Sisa' : 'Uang Bebas'}
              </div>
              <div
                className={`truncate text-[13.5px] font-extrabold tabular-nums ${
                  isHeroNegative ? 'text-[#dc2626]' : 'text-[#111827]'
                }`}
              >
                {formatIdr(heroAmt, hideAmounts)}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenOpeningBalance}
            className="flex items-center gap-2.5 px-3 text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f3f4f6] text-[#374151]">
              <CreditCard className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[10px] font-medium text-[#6b7280]">Kas Aktif</div>
              <div className="flex items-center gap-1.5">
                <span className="truncate text-[13.5px] font-extrabold tabular-nums text-[#111827]">
                  {formatIdr(data.summary.total_liquid_assets, hideAmounts)}
                </span>
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    isSalaryConfirmed ? 'bg-[#10b981]' : 'bg-[#f59e0b]'
                  }`}
                />
              </div>
            </div>
          </button>
        </div>

        {extraInc > 0 && (
          <div className="mt-2.5 flex justify-center">
            <span className="rounded-full bg-white/15 px-3 py-1 text-[10.5px] font-semibold text-emerald-50">
              + Luar gaji {formatIdr(extraInc, hideAmounts)} · Total sisa{' '}
              {formatIdr(data.projection?.projected_net_surplus ?? heroAmt, hideAmounts)}
            </span>
          </div>
        )}
      </section>

      <div className="flex flex-col gap-4 px-3.5">
        {/* Confirm Salary Card when projected */}
        {isSalaryProjected && onConfirmSalary && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = Number(salaryInput.replace(/[^\d]/g, '')) || data.salary.amount;
              if (parsed > 0) void onConfirmSalary(parsed, salaryDate);
            }}
            className="rounded-[20px] border border-emerald-200 bg-[#ecfdf5] p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-bold text-[#064e3b]">
                Gaji {formatIdr(data.salary.amount, hideAmounts)} sudah masuk?
              </span>
              <span className="rounded-full bg-[#065f46] px-2 py-0.5 text-[9.5px] font-bold text-white">
                Proyeksi
              </span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <input
                type="text"
                inputMode="numeric"
                value={salaryInput}
                onChange={(e) => setSalaryInput(e.target.value)}
                placeholder="Nominal gaji"
                className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-[12px] font-semibold tabular-nums text-[#111827] outline-none"
              />
              <input
                type="date"
                value={salaryDate}
                onChange={(e) => setSalaryDate(e.target.value)}
                className="rounded-xl border border-emerald-200 bg-white px-3 py-2 text-[12px] text-[#111827] outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={confirmingSalary}
              className="mt-2 w-full rounded-xl bg-[#065f46] py-2 text-[12px] font-bold text-white disabled:opacity-60"
            >
              {confirmingSalary ? 'Menyimpan...' : 'Konfirmasi Gaji Masuk'}
            </button>
          </form>
        )}

        {/* 2x2 Menu Utama (Careem "Your favourites" style) */}
        <section>
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="text-[16px] font-bold tracking-tight text-[#111827]">Ringkasan Utama</h2>
            <button
              type="button"
              onClick={onOpenDetails}
              className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#374151] shadow-sm"
            >
              Rincian
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {/* Tagihan */}
            <button
              type="button"
              onClick={() => onGoToTab('bills')}
              className="relative flex min-h-[120px] flex-col justify-between overflow-hidden rounded-[22px] bg-gradient-to-br from-white to-[#eefaf3] p-3.5 text-left shadow-[0_4px_16px_rgba(0,0,0,0.04)] active:scale-[0.98]"
            >
              <div>
                <div className="text-[14.5px] font-extrabold text-[#111827]">Tagihan</div>
                <div className="mt-0.5 text-[11.5px] text-[#6b7280]">
                  {data.active_bills.length} item ·{' '}
                  {formatIdr(totalBillsPlanned, hideAmounts)}
                </div>
              </div>
              <div className="mt-3 flex items-end justify-between">
                <span className="rounded-full bg-[#e6f7ee] px-2 py-0.5 text-[10px] font-bold text-[#065f46]">
                  {data.active_bills.filter(isBillPaid).length}/{data.active_bills.length} lunas
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#d7f5e5] text-[#065f46]">
                  <Receipt className="h-5 w-5" />
                </div>
              </div>
            </button>

            {/* Anggaran */}
            <button
              type="button"
              onClick={() => onGoToTab('budgets')}
              className="relative flex min-h-[120px] flex-col justify-between overflow-hidden rounded-[22px] bg-gradient-to-br from-white to-[#eefaf3] p-3.5 text-left shadow-[0_4px_16px_rgba(0,0,0,0.04)] active:scale-[0.98]"
            >
              <div>
                <div className="text-[14.5px] font-extrabold text-[#111827]">Anggaran</div>
                <div className="mt-0.5 text-[11.5px] text-[#6b7280]">
                  {formatIdr(totalBudgetAndSavings, hideAmounts)}
                </div>
              </div>
              <div className="mt-3 flex items-end justify-between">
                <span className="rounded-full bg-[#065f46] px-2 py-0.5 text-[10px] font-bold text-white">
                  {spendPct}% terpakai
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#d7f5e5] text-[#065f46]">
                  <PieChart className="h-5 w-5" />
                </div>
              </div>
            </button>

            {/* Proyeksi */}
            <button
              type="button"
              onClick={() => onGoToTab('projection')}
              className="relative flex min-h-[120px] flex-col justify-between overflow-hidden rounded-[22px] bg-gradient-to-br from-white to-[#eefaf3] p-3.5 text-left shadow-[0_4px_16px_rgba(0,0,0,0.04)] active:scale-[0.98]"
            >
              <div>
                <div className="text-[14.5px] font-extrabold text-[#111827]">Proyeksi</div>
                <div className="mt-0.5 text-[11.5px] text-[#6b7280]">
                  {nextMonthProj
                    ? `${nextMonthProj.label}: +${formatIdr(nextMonthProj.net_surplus, hideAmounts)}`
                    : '6 siklus bulanan'}
                </div>
              </div>
              <div className="mt-3 flex items-end justify-between">
                <span className="rounded-full bg-[#d7f5e5] px-2 py-0.5 text-[10px] font-bold text-[#065f46]">
                  {hasSalaryRaise ? '↑ Naik Gaji' : '6 Siklus'}
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#d7f5e5] text-[#065f46]">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </div>
            </button>

            {/* Anggota */}
            <button
              type="button"
              onClick={() => onGoToTab('members')}
              className="relative flex min-h-[120px] flex-col justify-between overflow-hidden rounded-[22px] bg-gradient-to-br from-white to-[#eefaf3] p-3.5 text-left shadow-[0_4px_16px_rgba(0,0,0,0.04)] active:scale-[0.98]"
            >
              <div>
                <div className="text-[14.5px] font-extrabold text-[#111827]">Anggota</div>
                <div className="mt-0.5 text-[11.5px] text-[#6b7280]">
                  Kas Utama · {members.length} anggota
                </div>
              </div>
              <div className="mt-3 flex items-end justify-between">
                <span className="rounded-full bg-[#e6f7ee] px-2 py-0.5 text-[10px] font-bold text-[#065f46]">
                  Realisasi
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#d7f5e5] text-[#065f46]">
                  <Users className="h-5 w-5" />
                </div>
              </div>
            </button>
          </div>
        </section>

        {/* Circular Icon Strip ("More services" style) */}
        <section>
          <h2 className="mb-2.5 text-[14px] font-bold text-[#111827]">Aksi Cepat</h2>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {quickActions.map((act) => {
              const Icon = act.icon;
              return (
                <button
                  key={act.label}
                  type="button"
                  onClick={act.onClick}
                  className="flex w-[58px] shrink-0 flex-col items-center gap-1.5"
                >
                  <div
                    className={`flex h-13 w-13 items-center justify-center rounded-full shadow-sm transition-transform active:scale-95 ${
                      act.primary
                        ? 'bg-[#065f46] text-white'
                        : 'border border-emerald-950/6 bg-white text-[#065f46]'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-[10.5px] font-semibold text-[#374151]">{act.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Tanggung Jawab Anggota (1:1 TV Rule) */}
        <section className="rounded-[22px] bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-[13.5px] font-bold text-[#111827]">Tanggung Jawab Anggota</h3>
            <button
              type="button"
              onClick={() => onGoToTab('members')}
              className="text-[11.5px] font-bold text-[#065f46]"
            >
              Detail →
            </button>
          </div>
          <div className="flex flex-col gap-3">
            {members.map((m) => {
              const resp = m.managed_total_responsibility ?? m.total_budget;
              const realized = m.managed_total_realized ?? m.total_spending;
              const pct = resp > 0 ? Math.min(100, Math.round((realized / resp) * 100)) : 0;
              const isOver = realized > resp && resp > 0;
              return (
                <div key={m.id}>
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="font-bold text-[#111827]">
                      {formatActorDisplayName(m.name, m.member_label)}
                    </span>
                    <span
                      className={`font-bold tabular-nums ${
                        isOver ? 'text-[#dc2626]' : 'text-[#4b5563]'
                      }`}
                    >
                      {formatIdr(realized, hideAmounts)} / {formatIdr(resp, hideAmounts)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#e5efe9]">
                    <div
                      className={`h-full rounded-full ${isOver ? 'bg-red-600' : 'bg-[#059669]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Yang Harus Dibayar / Aktivitas Terbaru */}
        <section className="rounded-[22px] bg-white p-4 shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRightTab('bills')}
                className={`rounded-full px-3 py-1.5 text-[11.5px] font-bold ${
                  rightTab === 'bills'
                    ? 'bg-[#d7f5e5] text-[#064e3b]'
                    : 'bg-[#f3f4f6] text-[#6b7280]'
                }`}
              >
                Yang Harus Dibayar
              </button>
              <button
                type="button"
                onClick={() => setRightTab('activities')}
                className={`rounded-full px-3 py-1.5 text-[11.5px] font-bold ${
                  rightTab === 'activities'
                    ? 'bg-[#d7f5e5] text-[#064e3b]'
                    : 'bg-[#f3f4f6] text-[#6b7280]'
                }`}
              >
                Aktivitas
              </button>
            </div>

            {rightTab === 'bills' && (
              <select
                value={billFilter}
                onChange={(e) => setBillFilter(e.target.value)}
                aria-label="Filter penanggung jawab"
                className="rounded-full border border-emerald-950/10 bg-[#f4f7f5] px-2.5 py-1 text-[11px] font-bold text-[#065f46] outline-none"
              >
                <option value="FAMILY">Keluarga</option>
                <option value="ALL">Semua</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {formatActorDisplayName(m.name, m.member_label)}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="mt-3 flex flex-col gap-2">
            {rightTab === 'bills' ? (
              filteredBills.length === 0 ? (
                <p className="py-4 text-center text-[12px] text-[#6b7280]">
                  Tidak ada tagihan aktif yang cocok.
                </p>
              ) : (
                filteredBills.slice(0, 6).map((bill) => {
                  const paid = isBillPaid(bill);
                  const partial = (bill.paid_amount ?? 0) > 0 && !paid;
                  const overpaid = (bill.overpaid_amount ?? 0) > 0;
                  const arrears = bill.bill_type === 'ARREARS';
                  const badge = parseDueDateBadge(bill.due_date);

                  return (
                    <button
                      key={bill.id}
                      type="button"
                      onClick={() => onSelectBill(bill)}
                      className="flex items-center gap-3 rounded-2xl bg-[#f4f7f5] p-3 text-left active:scale-[0.99]"
                    >
                      <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl bg-white shadow-sm">
                        <span className="text-[13px] font-bold leading-none text-[#111827]">
                          {badge.day}
                        </span>
                        <span className="mt-0.5 text-[8px] font-bold text-[#6b7280]">
                          {badge.month}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-bold text-[#111827]">
                          {bill.title}
                        </div>
                        <div className="truncate text-[11px] text-[#4b5563]">
                          {formatIdr(bill.amount, hideAmounts)} · {getBillOwnerText(bill)}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          paid && !overpaid
                            ? 'bg-[#d7f5e5] text-[#065f46]'
                            : overpaid || arrears
                              ? 'bg-red-100 text-red-700'
                              : partial
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-white text-[#4b5563]'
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
              )
            ) : data.recent_activities.length === 0 ? (
              <p className="py-4 text-center text-[12px] text-[#6b7280]">
                Belum ada aktivitas transaksi di siklus ini.
              </p>
            ) : (
              data.recent_activities.map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-[#f4f7f5] p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-bold text-[#111827]">
                      {act.description || act.category_name}
                    </div>
                    <div className="truncate text-[11px] text-[#6b7280]">
                      {act.category_name} · {act.date} · {act.recorded_by}
                    </div>
                  </div>
                  <span className="shrink-0 text-[12.5px] font-bold tabular-nums text-[#065f46]">
                    {formatIdr(act.amount, hideAmounts)}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-[#e5e7eb] pt-2.5">
            <span className="text-[11.5px] text-[#6b7280]">
              {rightTab === 'bills'
                ? `Belum dibayar (${filteredUnpaidCount} tagihan)`
                : 'Total pengeluaran tampil'}
            </span>
            <span className="text-[14.5px] font-extrabold tabular-nums text-[#111827]">
              {rightTab === 'bills'
                ? formatIdr(filteredUnpaidTotal, hideAmounts)
                : formatIdr(
                    data.recent_activities.reduce((s, a) => s + a.amount, 0),
                    hideAmounts,
                  )}
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
