import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import {
  BarChart3,
  Bell,
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  NotebookPen,
  RefreshCw,
  Settings,
  Wallet,
  X,
} from 'lucide-react';
import type { ActiveBillOrInstallment, MoneyDashboardPayload } from '~/components/features/glow/types';
import { GLOW_TODAY, toGlowDateKey } from '~/components/features/glow/ui/glow-context';
import { CategoriesDrawer } from '~/components/features/glow/ui/money/CategoriesDrawer';
import { FeatureNotesDrawer } from '~/components/features/glow/ui/money/FeatureNotesDrawer';
import { MoneyDetailsDrawer } from '~/components/features/glow/ui/money/MoneyDetailsDrawer';
import { PaymentModal } from '~/components/features/glow/ui/money/PaymentModal';
import { QuickRecordModal } from '~/components/features/glow/ui/money/QuickRecordModal';
import { IncomeControlDrawer, type IncomePlanItem } from '~/components/features/glow/ui/money/IncomeControlDrawer';
import { SalaryTimelineDrawer } from '~/components/features/glow/ui/money/SalaryTimelineDrawer';
import {
  disableBiometricLock,
  enableBiometricLock,
  getSavedPin,
  isBiometricLockEnabled,
  isBiometricSupported,
  setSavedPin,
} from '~/modules/auth/biometric-lock';
import { moneyApi } from '~/modules/glow/api';
import { GlowSettingsCatalog } from '../../GlowSettingsCatalog';
import type { TvBillItem, TvFamilyHealthPayload } from '../tv-health-types';
import {
  catatuApi,
  type ActorClaimItem,
  type ActorClaimsPayload,
  type AllocationPlanItem,
  type AllocationPlanPayload,
} from './catatu-api';
import { CatatuCatatTab } from './CatatuCatatTab';
import { CatatuLaporanTab } from './CatatuLaporanTab';
import { CatatuPengingatTab } from './CatatuPengingatTab';
import { CatatuRencanaTab } from './CatatuRencanaTab';

type CatatuTab = 'catat' | 'pengingat' | 'rencana' | 'laporan';

const MONTH_FULL_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const MONTH_SHORT_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

function stripYearFromCycle(cycleLabel?: string, month?: number): string {
  if (!cycleLabel) {
    const m1 = MONTH_SHORT_ID[((month ?? 12) - 1 + 12) % 12];
    const m2 = MONTH_SHORT_ID[(month ?? 12) % 12];
    return `28 ${m1} - 27 ${m2}`;
  }
  return cycleLabel.replace(/\s*\d{4}/g, '').trim();
}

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
    due_date: item.due_date,
    period_key: item.period_key,
    coa_id: item.coa_id ?? null,
    status: item.status === 'paid' || item.is_paid ? 'paid' : 'unpaid',
    holder_user_id: item.holder_user_id,
    tenor: item.tenor,
  };
}

export function CatatuShell() {
  const navigate = useNavigate();
  const [isHusband, setIsHusband] = useState(true);
  const [sessionUser, setSessionUser] = useState<{
    id: string;
    name: string;
    member_label: string;
    email: string;
    family_code: string;
  }>({
    id: 'usr_husband',
    name: 'Rayhan',
    member_label: 'Suami',
    email: 'rayhandaputra10@gmail.com',
    family_code: 'FAM_RAYHAN',
  });

  // Periode aktif: siklus gajian tgl 28 s/d 27 bulan berikutnya
  // Contoh: tgl 2 Jan 2027 -> siklus 2026-12 (28 Des - 27 Jan), bulan aktif = Januari
  const [periodOffset, setPeriodOffset] = useState(0);
  const now = new Date();
  const activeCycleStart =
    now.getDate() >= 28
      ? new Date(now.getFullYear(), now.getMonth(), 1)
      : new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const baseYear = activeCycleStart.getFullYear();
  const baseMonth = activeCycleStart.getMonth() + 1;
  const totalMonths = baseYear * 12 + (baseMonth - 1) + periodOffset;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = (totalMonths % 12) + 1;

  const [includeFamily, setIncludeFamily] = useState(false);
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<CatatuTab>('laporan');
  const [rencanaSubTab, setRencanaSubTab] = useState<'anggaran' | 'tabungan' | 'pemasukan' | 'belanja' | 'saran'>('anggaran');
  const [health, setHealth] = useState<TvFamilyHealthPayload | null>(null);
  const [dashboard, setDashboard] = useState<MoneyDashboardPayload | null>(null);
  const [allocationPlan, setAllocationPlan] = useState<AllocationPlanPayload | null>(null);
  const [claimsData, setClaimsData] = useState<ActorClaimsPayload | null>(null);
  const [incomePlans, setIncomePlans] = useState<IncomePlanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [hideAmounts] = useState(false);

  const [payingBill, setPayingBill] = useState<ActiveBillOrInstallment | null>(null);
  const [quickRecordOpen, setQuickRecordOpen] = useState(false);
  const [quickRecordTab, setQuickRecordTab] = useState<'expense' | 'income' | 'transfer'>('expense');
  const [incomeControlOpen, setIncomeControlOpen] = useState(false);
  const [salaryOpen, setSalaryOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [featureNotesOpen, setFeatureNotesOpen] = useState(false);
  const [settingsSheetOpen, setSettingsSheetOpen] = useState(false);
  const [showOtherPages, setShowOtherPages] = useState(false);
  const [bioEnabled, setBioEnabled] = useState(() => isBiometricLockEnabled());
  const [bioMsg, setBioMsg] = useState<string | null>(null);
  const [pinDraft, setPinDraft] = useState(() => getSavedPin());

  // Ganti Password
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passMsg, setPassMsg] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const meJson = (await fetch('/api/auth/me')
        .then((r) => r.json().catch(() => null))
        .catch(() => null)) as {
        data?: {
          user?: {
            id?: string;
            name?: string;
            member_label?: string;
            email?: string | null;
            family_code?: string;
            include_family?: boolean;
          };
        };
        user?: {
          id?: string;
          name?: string;
          member_label?: string;
          email?: string | null;
          family_code?: string;
          include_family?: boolean;
        };
      } | null;

      const u = meJson?.data?.user ?? meJson?.user;
      const activeUserId = u?.id ?? sessionUser.id;
      let effectiveIncludeFamily = includeFamily;
      if (!prefsLoaded && u && typeof u.include_family === 'boolean') {
        effectiveIncludeFamily = u.include_family;
        setIncludeFamily(u.include_family);
        setPrefsLoaded(true);
      }
      if (u?.member_label) {
        const husband = u.member_label.toLowerCase() !== 'istri';
        setIsHusband(husband);
        setSessionUser({
          id: activeUserId,
          name: u.name || u.member_label,
          member_label: u.member_label,
          email:
            u.email ||
            (husband ? 'rayhandaputra10@gmail.com' : 'salsabilahnur662@gmail.com'),
          family_code: u.family_code || 'FAM_RAYHAN',
        });
      }

      const [hRes, dRes, pRes, cRes, incRes] = await Promise.all([
        catatuApi.getScopedFamilyHealth({
          year: targetYear,
          month: targetMonth,
          userId: activeUserId,
          includeFamily: effectiveIncludeFamily,
        }),
        moneyApi.getDashboard(
          targetYear,
          targetMonth,
          'month',
          effectiveIncludeFamily ? 'family' : 'person',
          activeUserId,
        ),
        catatuApi.getAllocationPlan(targetYear, targetMonth),
        catatuApi.listActorClaims(`${targetYear}-${String(targetMonth).padStart(2, '0')}`),
        moneyApi.getIncomeControl({
          year: targetYear,
          month: targetMonth,
          scope: effectiveIncludeFamily ? 'family' : 'person',
        }),
      ]);

      if (hRes.data) setHealth(hRes.data as TvFamilyHealthPayload);
      if (dRes.data) setDashboard(dRes.data as MoneyDashboardPayload);
      if (pRes.data) setAllocationPlan(pRes.data);
      if (cRes.data) setClaimsData(cRes.data);
      if (incRes.data) setIncomePlans(incRes.data.plans ?? []);
    } finally {
      setLoading(false);
    }
  }, [targetYear, targetMonth, includeFamily, prefsLoaded, sessionUser.id]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    setActiveTab(isHusband ? 'laporan' : 'catat');
  }, [isHusband]);

  const handleExecuteBatchTransfer = async (items: AllocationPlanItem[]): Promise<string | null> => {
    if (!allocationPlan) return 'Data alokasi belum tersedia.';
    const res = await catatuApi.executeBatchTransfer({
      period_key: allocationPlan.period_key,
      from_coa_id: allocationPlan.payroll_coa.id,
      to_coa_id: allocationPlan.wife_target_coa.id,
      recipient_user_id: allocationPlan.wife_user_id,
      items,
    });
    if (res.error) return res.error;
    await loadAll();
    return null;
  };

  const handleRescueToSuami = async () => {
    if (!allocationPlan || allocationPlan.unallocated_amount <= 0) return;
    await loadAll();
  };

  const handleNotifyClaim = async (claim: ActorClaimItem) => {
    await catatuApi.updateActorClaim(claim.id, { status: 'NOTIFIED' });
    await loadAll();
  };

  const handleSettleClaim = async (claim: ActorClaimItem) => {
    await catatuApi.updateActorClaim(claim.id, { status: 'SETTLED' });
    await loadAll();
  };

  const handleNetOffClaims = async (claimIds: string[]) => {
    await catatuApi.netOffClaims(claimIds, 'Net-off lintas aktor oleh Suami');
    await loadAll();
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPassMsg(null);
    const res = await catatuApi.changePassword(oldPass, newPass);
    if (res.error) {
      setPassMsg(res.error);
    } else {
      setPassMsg('Password berhasil diubah.');
      setOldPass('');
      setNewPass('');
    }
  };

  const urgentCount =
    (health?.active_bills.filter((b) => b.status !== 'paid' && !b.is_paid).length ?? 0) +
    (claimsData?.summary.active_count ?? 0);

  const totalBudget =
    health?.budget_allocations.reduce((s, b) => s + b.budget, 0) ??
    health?.summary.total_expense_budget ??
    0;
  const totalSpent =
    health?.budget_allocations.reduce((s, b) => s + b.spent, 0) ??
    health?.summary.total_spending ??
    0;
  const totalRemaining = Math.max(0, totalBudget - totalSpent);

  const assetCoas = (dashboard?.coas ?? []).filter((c) => c.type === 'ASSET');
  const expenseCoas = (dashboard?.coas ?? []).filter((c) => c.type === 'EXPENSE');
  const incomeCoas = (dashboard?.coas ?? []).filter((c) => c.type === 'INCOME');

  // Topbar menampilkan bulan aktif (bulan akhir siklus 28 prev - 27 current, mis. 28 Des - 27 Jan = Januari)
  const monthLabel = MONTH_FULL_ID[targetMonth % 12] ?? 'Januari';
  const shortCycle = stripYearFromCycle(health?.period.cycle_label, targetMonth);

  return (
    <div className="mx-auto flex min-h-[calc(100vh-80px)] w-full max-w-md flex-col bg-[#FAF6F0] text-[#2B1E20]">
      {/* Top Bar Bersih: Kiri (Icon + Bulan + Badge Keluarga + Rentang), Kanan (< >) */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#EDE4DA] bg-[#FAF6F0]/95 px-3 py-2.5 backdrop-blur">
        <button
          type="button"
          onClick={() => {
            setShowOtherPages(false);
            setSettingsSheetOpen(true);
          }}
          aria-label="Buka Menu Setting Nurafin"
          className="flex items-center gap-2.5 text-left active:opacity-75"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2D6C8] bg-white text-[#A63D17] shadow-xs">
            <BookOpenText className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-[14.5px] font-bold leading-tight text-[#2B1E20]">{monthLabel}</p>
              {includeFamily && (
                <span className="rounded-full bg-[#DDF3E4] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-[#1E6B43]">
                  Keluarga
                </span>
              )}
            </div>
            <p className="text-[11px] font-medium text-[#8B817C]">{shortCycle}</p>
          </div>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPeriodOffset((v) => v - 1)}
            aria-label="Bulan sebelumnya"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E2D6C8] bg-white text-[#4A413E]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setPeriodOffset((v) => v + 1)}
            aria-label="Bulan berikutnya"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E2D6C8] bg-white text-[#4A413E]"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className={activeTab === 'catat' ? 'flex-1' : 'flex-1 px-3 pt-3 pb-20'}>
        {!health && loading ? (
          <div className="m-3 rounded-[20px] border border-[#E8DFD5] bg-white p-8 text-center text-[13px] text-[#6C625F]">
            Memuat data Nurafin...
          </div>
        ) : !health ? (
          <div className="m-3 rounded-[20px] border border-[#E8DFD5] bg-white p-6 text-center text-[13px] text-[#6C625F]">
            Data keuangan belum tersedia.
          </div>
        ) : activeTab === 'catat' ? (
          <CatatuCatatTab
            totalSpent={totalSpent}
            totalRemaining={totalRemaining}
            hideAmounts={hideAmounts}
            latestBatch={allocationPlan?.executed_batches?.[0] ?? null}
            recentActivities={health.recent_activities}
            expenseCoas={expenseCoas}
            onGoToRencana={() => {
              setRencanaSubTab('anggaran');
              setActiveTab('rencana');
            }}
            onGoToBelanja={() => {
              setRencanaSubTab('belanja');
              setActiveTab('rencana');
            }}
            onGoToPengingat={() => setActiveTab('pengingat')}
            onOpenQuickRecord={() => setQuickRecordOpen(true)}
            onSaved={loadAll}
          />
        ) : activeTab === 'pengingat' ? (
          <CatatuPengingatTab
            bills={health.active_bills}
            claimsData={claimsData}
            expenseCoas={expenseCoas}
            hideAmounts={hideAmounts}
            isHusband={isHusband}
            periodYear={targetYear}
            periodMonth={targetMonth}
            onPayBill={(b) => setPayingBill(toActionBill(b))}
            onNotifyClaim={handleNotifyClaim}
            onSettleClaim={handleSettleClaim}
            onNetOffClaims={handleNetOffClaims}
            onChanged={loadAll}
          />
        ) : activeTab === 'rencana' ? (
          <CatatuRencanaTab
            budgets={health.budget_allocations}
            savingsCoas={assetCoas.filter((c) => (c.monthly_budget ?? 0) > 0)}
            incomePlans={incomePlans}
            expenseCoas={expenseCoas}
            totalBudget={totalBudget}
            totalSpent={totalSpent}
            totalIncome={health.summary.total_income ?? 0}
            hideAmounts={hideAmounts}
            isHusband={isHusband}
            periodKey={health.period.period_key}
            initialSubTab={rencanaSubTab}
            allocationPlan={allocationPlan}
            onExecuteBatchTransfer={handleExecuteBatchTransfer}
            onRescueToSuami={handleRescueToSuami}
            onOpenCategories={() => setCategoriesOpen(true)}
            onOpenIncomeControl={() => setIncomeControlOpen(true)}
            onChanged={loadAll}
          />
        ) : (
          <CatatuLaporanTab
            health={health}
            expenseCoas={expenseCoas}
            hideAmounts={hideAmounts}
            onOpenDetails={() => setDetailsOpen(true)}
            onOpenCategories={() => setCategoriesOpen(true)}
            onOpenAddIncome={() => {
              setQuickRecordTab('income');
              setQuickRecordOpen(true);
            }}
            onOpenIncomeControl={() => setIncomeControlOpen(true)}
            onOpenSalaryTimeline={() => setSalaryOpen(true)}
            onChanged={loadAll}
          />
        )}
      </main>

      {/* Bottom 4-Tab Bar (Fixed) */}
      <nav className="fixed bottom-0 left-1/2 z-30 flex w-full max-w-md -translate-x-1/2 items-center justify-around border-t border-[#E8DFD5] bg-white/95 px-2 py-2 backdrop-blur">
        {(
          [
            { id: 'catat', label: 'Catat', icon: BookOpenText },
            { id: 'pengingat', label: 'Pengingat', icon: Bell, badge: urgentCount },
            { id: 'rencana', label: 'Rencana', icon: Wallet },
            { id: 'laporan', label: 'Laporan', icon: BarChart3 },
          ] as Array<{ id: CatatuTab; label: string; icon: typeof Bell; badge?: number }>
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-col items-center gap-0.5 px-4 py-1 text-[11px] font-semibold transition ${
                active ? 'text-[#A63D17]' : 'text-[#6C625F]'
              }`}
            >
              <div className="relative">
                <Icon className="h-5 w-5" />
                {tab.badge && tab.badge > 0 ? (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#A63D17] px-1 text-[9.5px] font-bold text-white">
                    {tab.badge > 9 ? '9+' : tab.badge}
                  </span>
                ) : null}
              </div>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Sheet Container (ala sim-student): Menu Setting Nurafin */}
      {settingsSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-[1px]"
          onClick={() => setSettingsSheetOpen(false)}
        >
          <div
            className="max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-[28px] border-t border-[#E8DFD5] bg-[#FAF6F0] px-4 pt-3 pb-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#D7CCC0]" />
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings className="h-4 w-4 text-[#A63D17]" />
                <span className="text-[14.5px] font-bold text-[#2B1E20]">
                  {showOtherPages ? 'Akses Halaman Lainnya' : 'Menu Setting · Nurafin'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSettingsSheetOpen(false)}
                aria-label="Tutup setting"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2D6C8] bg-white text-[#6C625F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!showOtherPages ? (
              <div className="space-y-3">
                {/* Active Session Card */}
                <div className="flex items-center justify-between rounded-2xl border border-[#E8DFD5] bg-white p-3.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[13.5px] font-bold text-[#2B1E20]">
                        {sessionUser.name} ({sessionUser.member_label})
                      </span>
                      <span className="rounded-full bg-[#DDF3E4] px-2 py-0.5 text-[10px] font-semibold text-[#1E6B43]">
                        {sessionUser.family_code}
                      </span>
                    </div>
                    <p className="truncate text-[11.5px] text-[#6C625F]">{sessionUser.email}</p>
                  </div>
                </div>

                {/* Opsi Scoping: Include Data Keluarga */}
                <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#E8DFD5] bg-white px-4 py-3">
                  <div>
                    <p className="text-[12.5px] font-bold text-[#2B1E20]">Include Data Keluarga</p>
                    <p className="text-[11px] text-[#6C625F]">
                      Tampilkan pos bersama keluarga (tanpa pos pribadi member lain)
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={includeFamily}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setIncludeFamily(next);
                      setPrefsLoaded(true);
                      void catatuApi.updatePreferences(next);
                    }}
                    className="h-4 w-4 accent-[#A63D17]"
                  />
                </label>

                {/* Shortcut Catat Ide & Halaman Notebook */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsSheetOpen(false);
                      setFeatureNotesOpen(true);
                    }}
                    className="flex items-center gap-2 rounded-2xl border border-[#E8DFD5] bg-white px-3.5 py-3 text-left"
                  >
                    <NotebookPen className="h-4 w-4 shrink-0 text-[#A63D17]" />
                    <div>
                      <p className="text-[12.5px] font-bold text-[#2B1E20]">Catat Ide</p>
                      <p className="text-[10.5px] text-[#6C625F]">Checklist fitur</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsSheetOpen(false);
                      navigate('/glow/notebook');
                    }}
                    className="flex items-center gap-2 rounded-2xl border border-[#E8DFD5] bg-white px-3.5 py-3 text-left"
                  >
                    <BookOpenText className="h-4 w-4 shrink-0 text-[#A63D17]" />
                    <div>
                      <p className="text-[12.5px] font-bold text-[#2B1E20]">Notebook</p>
                      <p className="text-[10.5px] text-[#6C625F]">Catatan pribadi</p>
                    </div>
                  </button>
                </div>

                {/* Ganti PIN 4-Digit & Biometrik */}
                <div className="space-y-2.5 rounded-2xl border border-[#E8DFD5] bg-white p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[12.5px] font-semibold text-[#2B1E20]">Ganti PIN 4-Digit</p>
                      <p className="text-[11px] text-[#6C625F]">PIN buka kunci cepat PWA</p>
                    </div>
                    <input
                      type="password"
                      maxLength={4}
                      inputMode="numeric"
                      value={pinDraft}
                      onChange={(e) => {
                        const v = e.target.value.replace(/\D/g, '').slice(0, 4);
                        setPinDraft(v);
                        if (v.length === 4) {
                          setSavedPin(v);
                          setBioMsg('PIN 4-digit tersimpan.');
                        }
                      }}
                      className="w-16 rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-2.5 py-1 text-center font-mono text-[13px] font-bold outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-between border-t border-[#F2EAE2] pt-2.5">
                    <span className="text-[12px] font-medium text-[#2B1E20]">
                      Kunci Biometrik (Sidik Jari / Face ID)
                    </span>
                    <button
                      type="button"
                      disabled={!isBiometricSupported()}
                      onClick={async () => {
                        if (bioEnabled) {
                          disableBiometricLock();
                          setBioEnabled(false);
                          setBioMsg('Kunci biometrik dimatikan.');
                        } else {
                          const r = await enableBiometricLock(sessionUser.email);
                          if (r.ok) {
                            setBioEnabled(true);
                            setBioMsg('Biometrik aktif.');
                          } else {
                            setBioMsg(r.error ?? 'Gagal mengaktifkan.');
                          }
                        }
                      }}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                        bioEnabled ? 'bg-[#DDF3E4] text-[#1E6B43]' : 'bg-[#2B1E20] text-white'
                      }`}
                    >
                      {bioEnabled ? 'Aktif' : 'Aktifkan'}
                    </button>
                  </div>
                  {bioMsg && <p className="text-[11px] text-[#A63D17]">{bioMsg}</p>}
                </div>

                {/* Ganti Password Akun */}
                <form
                  onSubmit={handleChangePassword}
                  className="space-y-2 rounded-2xl border border-[#E8DFD5] bg-white p-3.5"
                >
                  <p className="text-[12.5px] font-semibold text-[#2B1E20]">Ganti Password Akun</p>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="password"
                      value={oldPass}
                      onChange={(e) => setOldPass(e.target.value)}
                      required
                      placeholder="Password lama"
                      className="rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-2.5 py-1.5 text-[12px]"
                    />
                    <input
                      type="password"
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      required
                      placeholder="Password baru"
                      className="rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-2.5 py-1.5 text-[12px]"
                    />
                  </div>
                  {passMsg && <p className="text-[11px] text-[#A63D17]">{passMsg}</p>}
                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#2B1E20] py-1.5 text-[11.5px] font-semibold text-white"
                  >
                    Simpan Password Baru
                  </button>
                </form>

                {/* Akses Halaman Lainnya */}
                <button
                  type="button"
                  onClick={() => setShowOtherPages(true)}
                  className="flex w-full items-center justify-between rounded-2xl border border-[#E8DFD5] bg-white px-4 py-3 text-left"
                >
                  <div>
                    <p className="text-[13px] font-bold text-[#2B1E20]">Akses Halaman Lainnya</p>
                    <p className="text-[11px] text-[#6C625F]">
                      Scan QR TV, AI Brain, Kalender, Kerja, dll.
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#A63D17]" />
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sessionStorage.removeItem('rayeearc_unlocked_at');
                      window.location.reload();
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-full border border-[#E2D6C8] bg-white py-2.5 text-[12px] font-semibold text-[#2B1E20]"
                  >
                    <Lock className="h-3.5 w-3.5" /> Kunci Layar
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await moneyApi.logout().catch(() => undefined);
                      window.location.assign('/glow/login');
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-full bg-[#A63D17] py-2.5 text-[12px] font-semibold text-white"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Keluar Akun
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setShowOtherPages(false)}
                  className="text-[12px] font-semibold text-[#A63D17]"
                >
                  ← Kembali ke Menu Setting
                </button>
                <GlowSettingsCatalog
                  currentPath="/glow/money"
                  biometricSupported={isBiometricSupported()}
                  biometricEnabled={bioEnabled}
                  biometricMessage={bioMsg}
                  onToggleBiometric={async () => {
                    if (bioEnabled) {
                      disableBiometricLock();
                      setBioEnabled(false);
                    } else {
                      const r = await enableBiometricLock(sessionUser.email);
                      if (r.ok) setBioEnabled(true);
                    }
                  }}
                  onNavigate={(route) => {
                    setSettingsSheetOpen(false);
                    navigate(route);
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Shared Modals */}
      <PaymentModal
        item={payingBill}
        assetCoas={assetCoas}
        expenseCoas={expenseCoas}
        activePeriodKey={health?.period.period_key}
        recordedBy={isHusband ? 'Suami' : 'Istri'}
        onClose={() => setPayingBill(null)}
        onPaid={() => void loadAll()}
      />
      <QuickRecordModal
        open={quickRecordOpen}
        onClose={() => setQuickRecordOpen(false)}
        defaultDate={toGlowDateKey(GLOW_TODAY)}
        assetCoas={assetCoas}
        expenseCoas={expenseCoas}
        incomeCoas={incomeCoas}
        scopeMode={includeFamily ? 'family' : 'person'}
        recordedBy={isHusband ? 'Suami' : 'Istri'}
        initialTab={quickRecordTab}
        onSaved={() => void loadAll()}
      />
      <SalaryTimelineDrawer
        open={salaryOpen}
        onClose={() => setSalaryOpen(false)}
        currentYear={targetYear}
        onChanged={() => void loadAll()}
      />
      <IncomeControlDrawer
        open={incomeControlOpen}
        onClose={() => setIncomeControlOpen(false)}
        year={targetYear}
        month={targetMonth}
        scope={includeFamily ? 'family' : 'person'}
        assetCoas={assetCoas}
        familyMembers={dashboard?.family_members ?? []}
        onChanged={() => void loadAll()}
      />
      <MoneyDetailsDrawer
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        dashboard={dashboard}
        scopeMode={includeFamily ? 'family' : 'person'}
        scopeUserId={sessionUser.id}
        familyMembers={dashboard?.family_members ?? []}
        onChangeScope={() => undefined}
        onOpenOpeningBalance={() => undefined}
        onOpenCategories={() => setCategoriesOpen(true)}
        onOpenSalaryTimeline={() => undefined}
        onOpenDebtCc={() => undefined}
        onChanged={() => void loadAll()}
      />
      <CategoriesDrawer
        open={categoriesOpen}
        onClose={() => setCategoriesOpen(false)}
        year={targetYear}
        month={targetMonth}
        totalIncome={health?.summary.total_income ?? 0}
        totalLiquidAssets={health?.summary.total_liquid_assets ?? 0}
        expenseBudgetTotal={health?.summary.total_expense_budget ?? 0}
        savingsTargetTotal={health?.salary_metrics?.total_savings_target ?? 0}
        monthlyBillsAndInstallments={
          (health?.summary.total_bills ?? 0) + (health?.summary.total_installments ?? 0)
        }
        totalAllDebt={dashboard?.summary.total_all_debt ?? 0}
        familyMembers={dashboard?.family_members ?? []}
        onChanged={() => void loadAll()}
      />
      <FeatureNotesDrawer
        open={featureNotesOpen}
        onClose={() => setFeatureNotesOpen(false)}
      />
    </div>
  );
}
