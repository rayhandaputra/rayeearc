import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bot,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  History,
  NotebookPen,
  RefreshCw,
} from 'lucide-react';
import type { ActiveBillOrInstallment, MoneyDashboardPayload } from '~/components/features/glow/types';
import { GLOW_TODAY, toGlowDateKey, useGlowStore } from '~/components/features/glow/ui/glow-context';
import { GlowMoneyView } from '~/components/features/glow/ui/glow-money';
import { ArrearsModal } from '~/components/features/glow/ui/money/ArrearsModal';
import { BillsDrawer } from '~/components/features/glow/ui/money/BillsDrawer';
import { CategoriesDrawer } from '~/components/features/glow/ui/money/CategoriesDrawer';
import { DebtAndCcDrawer } from '~/components/features/glow/ui/money/DebtAndCcDrawer';
import { EditBillModal } from '~/components/features/glow/ui/money/EditBillModal';
import { FeatureNotesDrawer } from '~/components/features/glow/ui/money/FeatureNotesDrawer';
import { MoneyAgentDrawer } from '~/components/features/glow/ui/money/MoneyAgentDrawer';
import { MoneyDetailsDrawer } from '~/components/features/glow/ui/money/MoneyDetailsDrawer';
import { OpeningBalanceModal } from '~/components/features/glow/ui/money/OpeningBalanceModal';
import { PaymentModal } from '~/components/features/glow/ui/money/PaymentModal';
import { QuickRecordModal } from '~/components/features/glow/ui/money/QuickRecordModal';
import { SalaryTimelineDrawer } from '~/components/features/glow/ui/money/SalaryTimelineDrawer';
import { moneyApi } from '~/modules/glow/api';
import { MobileMoneyBillsTab } from './MobileMoneyBillsTab';
import { MobileMoneyBudgetsTab } from './MobileMoneyBudgetsTab';
import { MobileMoneyMembersTab } from './MobileMoneyMembersTab';
import { MobileMoneyOverviewTab } from './MobileMoneyOverviewTab';
import { MobileMoneyProjectionTab } from './MobileMoneyProjectionTab';
import type { TvBillItem, TvFamilyHealthPayload } from './tv-health-types';

type MoneyTab = 'overview' | 'bills' | 'budgets' | 'projection' | 'members';

const TABS: Array<{ id: MoneyTab; label: string }> = [
  { id: 'overview', label: 'Beranda' },
  { id: 'bills', label: 'Tagihan' },
  { id: 'budgets', label: 'Anggaran' },
  { id: 'projection', label: 'Proyeksi' },
  { id: 'members', label: 'Anggota' },
];

function toActionBill(item: TvBillItem): ActiveBillOrInstallment {
  return {
    id: item.id,
    kind: item.kind ?? (item.bill_type === 'INSTALLMENT' ? 'INSTALLMENT' : 'BILL'),
    installment_kind: item.installment_kind as ActiveBillOrInstallment['installment_kind'],
    bill_type: item.bill_type === 'ARREARS' ? 'ARREARS' : 'REGULAR',
    payment_type:
      item.payment_type ??
      (item.bill_type === 'INSTALLMENT' ? 'DEBT_INSTALLMENT' : 'BILL_PAYMENT'),
    title: item.title,
    amount: item.amount,
    principal_per_month: item.principal_per_month ?? null,
    interest_per_month: item.interest_per_month ?? null,
    due_date: item.due_date,
    period_key: item.period_key,
    status: item.status ?? 'unpaid',
    loan_journal_id: item.loan_journal_id,
    coa_id: item.coa_id ?? null,
    holder_user_id: item.holder_user_id ?? null,
    tenor: item.tenor,
    note: item.note ?? null,
  };
}

export function MobileMoneyView() {
  const { state } = useGlowStore();

  const [useLegacyView, setUseLegacyView] = useState(false);
  const [activeTab, setActiveTab] = useState<MoneyTab>('overview');
  const [monthOffset, setMonthOffset] = useState(0);
  const [hideAmounts, setHideAmounts] = useState(false);
  const [recordedBy, setRecordedBy] = useState<'Suami' | 'Istri'>('Suami');

  const [health, setHealth] = useState<TvFamilyHealthPayload | null>(null);
  const [dashboard, setDashboard] = useState<MoneyDashboardPayload | null>(
    state.moneyDashboard ?? null,
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmingSalary, setConfirmingSalary] = useState(false);

  // Modals & Drawers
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

  const viewMonth = useMemo(() => {
    let baseYear = GLOW_TODAY.getFullYear();
    let baseMonth =
      GLOW_TODAY.getDate() < 28 ? GLOW_TODAY.getMonth() - 1 : GLOW_TODAY.getMonth();
    if (baseMonth < 0) {
      baseMonth = 11;
      baseYear -= 1;
    }
    if (baseYear < 2026 || (baseYear === 2026 && baseMonth < 11)) {
      baseYear = 2026;
      baseMonth = 11;
    }
    return new Date(baseYear, baseMonth + monthOffset, 1);
  }, [monthOffset]);

  const targetYear = viewMonth.getFullYear();
  const targetMonth = viewMonth.getMonth() + 1;

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    const [healthRes, dashRes] = await Promise.all([
      moneyApi.getFamilyHealth(targetYear, targetMonth, 'family'),
      moneyApi.getDashboard(targetYear, targetMonth, 'month', 'family', null),
    ]);
    if (healthRes.error) setErrorMsg(healthRes.error);
    if (dashRes.error && !healthRes.error) setErrorMsg(dashRes.error);
    if (healthRes.data) setHealth(healthRes.data);
    if (dashRes.data) setDashboard(dashRes.data);
    setLoading(false);
  }, [targetYear, targetMonth]);

  useEffect(() => {
    void moneyApi.getMe().then((res) => {
      if (res.data?.authenticated && res.data.user) {
        setRecordedBy(res.data.user.member_label === 'Istri' ? 'Istri' : 'Suami');
      }
    });
  }, []);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const coas = dashboard?.coas ?? [];
  const assetCoas = useMemo(
    () => coas.filter((c) => c.type === 'ASSET' && !c.is_parent),
    [coas],
  );
  const expenseCoas = useMemo(
    () => coas.filter((c) => c.type === 'EXPENSE' && !c.is_parent),
    [coas],
  );
  const incomeCoas = useMemo(
    () => coas.filter((c) => c.type === 'INCOME' && c.id !== 'coa_02'),
    [coas],
  );

  const handleConfirmSalary = async (amount: number, receivedDate: string) => {
    setConfirmingSalary(true);
    setErrorMsg(null);
    const res = await moneyApi.confirmSalary({
      year: targetYear,
      month: targetMonth,
      amount,
      received_date: receivedDate,
      wallet_coa_id: assetCoas[0]?.id ?? 'coa_01',
    });
    setConfirmingSalary(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    await refreshAll();
  };

  const handleToggleBillVisibility = async (id: string, isHidden: boolean) => {
    const res = await moneyApi.setBillVisibility(id, isHidden);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    await refreshAll();
  };

  const handleToggleHiddenMember = async (userId: string) => {
    const current = health?.hidden_summary?.hidden_member_ids ?? [];
    const next = current.includes(userId)
      ? current.filter((x) => x !== userId)
      : [...current, userId];
    const res = await moneyApi.setHiddenBillMembers(next);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    await refreshAll();
  };

  if (useLegacyView) {
    return (
      <div className="mx-auto max-w-3xl px-3 pt-4">
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={() => setUseLegacyView(false)}
            className="rounded-full bg-[#065f46] px-3.5 py-1.5 text-[11.5px] font-semibold text-white"
          >
            Kembali ke Tampilan Baru
          </button>
        </div>
        <GlowMoneyView />
      </div>
    );
  }

  const cycleLabel =
    health?.period.cycle_label ||
    health?.period.period_key ||
    `${targetYear}-${String(targetMonth).padStart(2, '0')}`;

  const summary = dashboard?.summary ?? {
    safe_to_spend: health?.summary.safe_to_spend ?? 0,
    total_income: health?.summary.total_income ?? 0,
    total_spending: health?.summary.total_spending ?? 0,
    total_bills: health?.summary.total_bills ?? 0,
    total_installments: health?.summary.total_installments ?? 0,
    total_savings_balance: 0,
    total_remaining_debt: 0,
    net_worth: health?.summary.net_worth ?? 0,
  };
  const hotMoney = dashboard?.hot_money ?? {
    total_limit: health?.hot_money.total_limit ?? 10000000,
    used_balance: health?.hot_money.used_balance ?? 0,
    available_limit: health?.hot_money.available_limit ?? 10000000,
    next_due_date: health?.hot_money.next_due_date ?? '2027-01-05',
    billing_date: health?.hot_money.billing_date ?? 15,
    due_date: health?.hot_money.due_date ?? 5,
  };

  return (
    <div className="min-h-screen w-full bg-[#f4f7f5] pb-28">
      {/* Error Banner */}
      {errorMsg && (
        <div className="mx-3.5 mt-3 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] text-red-700">
          {errorMsg}
        </div>
      )}

      {!health ? (
        <div className="p-6 text-center">
          <div className="rounded-[22px] bg-white p-6 text-[13px] text-[#6b7280] shadow-sm">
            {loading ? 'Memuat data keuangan keluarga...' : 'Data belum tersedia. Tekan refresh.'}
          </div>
        </div>
      ) : activeTab === 'overview' ? (
        <MobileMoneyOverviewTab
          data={health}
          hideAmounts={hideAmounts}
          loading={loading}
          cycleLabel={cycleLabel}
          onPrevCycle={() => setMonthOffset((v) => v - 1)}
          onNextCycle={() => setMonthOffset((v) => v + 1)}
          onTogglePrivacy={() => setHideAmounts((v) => !v)}
          onRefresh={() => void refreshAll()}
          onGoToTab={(tab) => setActiveTab(tab)}
          onSelectBill={(bill) => {
            if (bill.status !== 'paid' && !bill.is_paid) setPayingItem(toActionBill(bill));
          }}
          onQuickRecord={() => setQuickRecordOpen(true)}
          onAddArrears={() => setArrearsModalOpen(true)}
          onOpenOpeningBalance={() => setOpeningBalanceModalOpen(true)}
          onOpenDebtCc={() => setDebtCcDrawerOpen(true)}
          onOpenSalary={() => setSalaryDrawerOpen(true)}
          onOpenAgent={() => setAgentDrawerOpen(true)}
          onOpenNotes={() => setFeatureNotesOpen(true)}
          onOpenDetails={() => setDetailsDrawerOpen(true)}
          onConfirmSalary={handleConfirmSalary}
          confirmingSalary={confirmingSalary}
          defaultSalaryDate={toGlowDateKey(GLOW_TODAY)}
        />
      ) : (
        <>
          {/* Compact Forest-Green Subheader for Secondary Tabs */}
          <header className="sticky top-0 z-20 rounded-b-[24px] bg-gradient-to-br from-[#0d4d38] to-[#02231a] px-3.5 pt-4 pb-3 text-white shadow-md">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Kembali ke Beranda"
                  onClick={() => setActiveTab('overview')}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div>
                  <div className="text-[14px] font-bold leading-tight">
                    {TABS.find((t) => t.id === activeTab)?.label}
                  </div>
                  <div className="text-[10px] text-emerald-100/80">{cycleLabel}</div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label={hideAmounts ? 'Tampilkan angka' : 'Sembunyikan angka'}
                  onClick={() => setHideAmounts((v) => !v)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white"
                >
                  {hideAmounts ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  aria-label="Refresh"
                  onClick={() => void refreshAll()}
                  disabled={loading}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  aria-label="AI Assistant"
                  onClick={() => setAgentDrawerOpen(true)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white"
                >
                  <Bot className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Ide Fitur"
                  onClick={() => setFeatureNotesOpen(true)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white"
                >
                  <NotebookPen className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5">
              {TABS.map((t) => {
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`shrink-0 rounded-full px-3 py-1 text-[11.5px] font-bold ${
                      active ? 'bg-[#d7f5e5] text-[#064e3b]' : 'bg-white/10 text-emerald-50'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </header>

          <div className="px-3.5 pt-3.5">
            {activeTab === 'bills' ? (
              <MobileMoneyBillsTab
                bills={health.active_bills}
                actors={health.actors}
                hiddenSummary={health.hidden_summary}
                hideAmounts={hideAmounts}
                onPayBill={(b) => setPayingItem(toActionBill(b))}
                onEditBill={(b) => setEditingBillItem(toActionBill(b))}
                onToggleBillVisibility={handleToggleBillVisibility}
                onToggleHiddenMember={handleToggleHiddenMember}
                onAddArrears={() => setArrearsModalOpen(true)}
                onManageBills={() => setBillsDrawerOpen(true)}
              />
            ) : activeTab === 'budgets' ? (
              <MobileMoneyBudgetsTab
                budgets={health.budget_allocations}
                totalExpenseBudget={health.summary.total_expense_budget}
                hideAmounts={hideAmounts}
                onOpenCategories={() => setCategoriesDrawerOpen(true)}
              />
            ) : activeTab === 'projection' ? (
              <MobileMoneyProjectionTab
                items={health.monthly_projection ?? []}
                hideAmounts={hideAmounts}
                onEditSalary={() => setSalaryDrawerOpen(true)}
              />
            ) : (
              <MobileMoneyMembersTab
                familyCode={health.family_code}
                totalIncomeFallback={health.summary.total_income}
                actors={health.actors}
                bills={health.active_bills}
                hiddenSummary={health.hidden_summary}
                hideAmounts={hideAmounts}
              />
            )}
          </div>
        </>
      )}

      {/* Subtle Legacy Fallback Link */}
      <div className="pt-2 text-center">
        <button
          type="button"
          onClick={() => setUseLegacyView(true)}
          className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium text-[#6b7280] hover:text-[#111827]"
        >
          <History className="h-3.5 w-3.5" />
          Buka Tampilan Lama (Jurnal &amp; Pembatalan)
        </button>
      </div>

      {/* Reused Existing Write Modals & Drawers */}
      <QuickRecordModal
        open={quickRecordOpen}
        onClose={() => setQuickRecordOpen(false)}
        defaultDate={toGlowDateKey(GLOW_TODAY)}
        assetCoas={assetCoas}
        expenseCoas={expenseCoas}
        incomeCoas={incomeCoas}
        scopeMode="family"
        recordedBy={recordedBy}
        onSaved={() => void refreshAll()}
      />
      <MoneyAgentDrawer
        open={agentDrawerOpen}
        onClose={() => setAgentDrawerOpen(false)}
        onSaved={refreshAll}
      />
      <MoneyDetailsDrawer
        open={detailsDrawerOpen}
        onClose={() => setDetailsDrawerOpen(false)}
        dashboard={dashboard}
        scopeMode="family"
        scopeUserId={null}
        familyMembers={dashboard?.family_members ?? []}
        onChangeScope={() => undefined}
        onOpenOpeningBalance={() => setOpeningBalanceModalOpen(true)}
        onOpenCategories={() => setCategoriesDrawerOpen(true)}
        onOpenSalaryTimeline={() => setSalaryDrawerOpen(true)}
        onOpenDebtCc={() => setDebtCcDrawerOpen(true)}
        onChanged={() => void refreshAll()}
      />
      <BillsDrawer
        open={billsDrawerOpen}
        onClose={() => setBillsDrawerOpen(false)}
        assetCoas={assetCoas}
        expenseCoas={expenseCoas}
        recordedBy={recordedBy}
        onChanged={() => void refreshAll()}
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
        onChanged={() => void refreshAll()}
      />
      <SalaryTimelineDrawer
        open={salaryDrawerOpen}
        onClose={() => setSalaryDrawerOpen(false)}
        currentYear={targetYear}
        onChanged={() => void refreshAll()}
      />
      <DebtAndCcDrawer
        open={debtCcDrawerOpen}
        onClose={() => setDebtCcDrawerOpen(false)}
        assetCoas={assetCoas}
        hotMoney={hotMoney}
        savingsBalance={summary.total_savings_balance}
        recordedBy={recordedBy}
        onChanged={() => void refreshAll()}
      />
      <OpeningBalanceModal
        open={openingBalanceModalOpen}
        onClose={() => setOpeningBalanceModalOpen(false)}
        onSaved={() => void refreshAll()}
      />
      <PaymentModal
        key={payingItem?.id ?? 'closed'}
        item={payingItem}
        onClose={() => setPayingItem(null)}
        assetCoas={assetCoas}
        expenseCoas={expenseCoas}
        activePeriodKey={health?.period?.period_key}
        recordedBy={recordedBy}
        onPaid={() => void refreshAll()}
      />
      <ArrearsModal
        open={arrearsModalOpen}
        onClose={() => setArrearsModalOpen(false)}
        expenseCoas={expenseCoas}
        familyMembers={dashboard?.family_members ?? []}
        onSaved={() => void refreshAll()}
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
        onSaved={() => void refreshAll()}
      />
    </div>
  );
}
