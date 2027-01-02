import { useEffect, useState, type FormEvent } from 'react';
import {
  Bike,
  Check,
  GraduationCap,
  Pencil,
  Plus,
  Send,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Trash2,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { moneyApi } from '~/modules/glow/api';
import type { IncomePlanItem } from '~/components/features/glow/ui/money/IncomeControlDrawer';
import type { CoaOption } from '~/components/features/glow/types';
import { formatIdr } from '../format';
import type { TvBudgetAllocation } from '../tv-health-types';
import {
  catatuApi,
  type AllocationPlanPayload,
  type ShoppingBudgetMapping,
  type WeeklyShoppingPlan,
} from './catatu-api';

interface CatatuRencanaTabProps {
  budgets: TvBudgetAllocation[];
  savingsCoas: CoaOption[];
  incomePlans: IncomePlanItem[];
  expenseCoas: CoaOption[];
  totalBudget: number;
  totalSpent: number;
  totalIncome: number;
  hideAmounts: boolean;
  isHusband: boolean;
  periodKey?: string;
  initialSubTab?: 'anggaran' | 'tabungan' | 'pemasukan' | 'belanja' | 'saran';
  allocationPlan: AllocationPlanPayload | null;
  onExecuteBatchTransfer: (items: AllocationPlanPayload['istri_items']) => Promise<string | null>;
  onRescueToSuami: () => Promise<void>;
  onOpenCategories: () => void;
  onOpenIncomeControl: () => void;
  onChanged: () => Promise<void>;
}

const ICONS = [ShoppingBag, Zap, Bike, GraduationCap, Wallet];
const ICON_COLORS = [
  'bg-[#FBEAE3] text-[#A63D17]',
  'bg-[#FCE9D8] text-[#B45309]',
  'bg-[#FDE8E8] text-[#B91C1C]',
  'bg-[#FEF3C7] text-[#A16207]',
  'bg-[#EDE9FE] text-[#6D28D9]',
];

function formatCompact(n: number): string {
  if (n >= 1_000_000) {
    const jt = n / 1_000_000;
    return `${Number.isInteger(jt) ? jt : jt.toFixed(1).replace('.', ',')}jt`;
  }
  if (n >= 1_000) return `${Math.round(n / 1_000)}rb`;
  return String(n);
}

export function CatatuRencanaTab({
  budgets,
  savingsCoas,
  incomePlans,
  expenseCoas,
  totalBudget,
  totalSpent,
  totalIncome,
  hideAmounts,
  isHusband,
  periodKey,
  initialSubTab,
  allocationPlan,
  onExecuteBatchTransfer,
  onRescueToSuami,
  onOpenCategories,
  onOpenIncomeControl,
  onChanged,
}: CatatuRencanaTabProps) {
  const [subTab, setSubTab] = useState<'anggaran' | 'tabungan' | 'pemasukan' | 'belanja' | 'saran'>(
    initialSubTab ?? 'anggaran',
  );
  useEffect(() => {
    if (initialSubTab) setSubTab(initialSubTab);
  }, [initialSubTab]);
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [batchFeedback, setBatchFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Weekly Shopping Plans & Custom Distribution Sections (ala /glow/groceries + multi-budget mapping)
  const [shoppingPlans, setShoppingPlans] = useState<WeeklyShoppingPlan[]>([]);
  const [newPlanWeek, setNewPlanWeek] = useState('Minggu 1');
  const [newPlanTitle, setNewPlanTitle] = useState('');
  const [newDistTag, setNewDistTag] = useState('Istri');
  const [newDistTitle, setNewDistTitle] = useState('');
  const [newItemTextByPlan, setNewItemTextByPlan] = useState<Record<string, string>>({});
  const [newItemAmtByPlan, setNewItemAmtByPlan] = useState<Record<string, string>>({});
  const [mapCoaByPlan, setMapCoaByPlan] = useState<Record<string, string>>({});
  const [mapAmtByPlan, setMapAmtByPlan] = useState<Record<string, string>>({});

  const regularShoppingPlans = shoppingPlans.filter((p) => !p.week_label.startsWith('DIST|'));
  const distributionPlans = shoppingPlans.filter((p) => p.week_label.startsWith('DIST|'));

  // Edit Modals: Pengeluaran / Tabungan & Pemasukan
  const [editingCategory, setEditingCategory] = useState<{
    id: string;
    kind: 'EXPENSE' | 'SAVINGS';
    name: string;
    amount: string;
    adjustmentAmount: number;
    adjustmentNote: string;
    clearAdjustment: boolean;
  } | null>(null);
  const [editingIncomePlan, setEditingIncomePlan] = useState<{
    plan: IncomePlanItem;
    title: string;
    amount: string;
    isRecurring: boolean;
    day: string;
  } | null>(null);
  const [interventionTarget, setInterventionTarget] = useState<IncomePlanItem | null>(null);
  const [intPeriod, setIntPeriod] = useState('2027-01');
  const [intAmount, setIntAmount] = useState('');
  const [intNote, setIntNote] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const loadShoppingPlans = async () => {
    const res = await catatuApi.listShoppingPlans(periodKey);
    if (res.data) setShoppingPlans(res.data);
  };

  useEffect(() => {
    void loadShoppingPlans();
  }, [periodKey]);

  useEffect(() => {
    if (!allocationPlan?.istri_items) return;
    const init: Record<string, boolean> = {};
    for (const item of allocationPlan.istri_items) {
      init[`${item.kind}:${item.coa_id}:${item.name}`] = true;
    }
    setSelectedIds(init);
  }, [allocationPlan?.period_key, allocationPlan?.istri_items?.length]);

  const remaining = Math.max(0, totalBudget - totalSpent);
  const pct = totalBudget > 0 ? Math.min(100, Math.round((totalSpent / totalBudget) * 100)) : 0;

  const checkedIstriItems = (allocationPlan?.istri_items ?? []).filter(
    (item) => selectedIds[`${item.kind}:${item.coa_id}:${item.name}`] !== false,
  );
  const checkedTotal = checkedIstriItems.reduce((s, i) => s + i.amount, 0);

  const handleCreateShoppingPlan = async (e: FormEvent) => {
    e.preventDefault();
    if (!newPlanTitle.trim()) return;
    await catatuApi.createShoppingPlan({
      period_key: periodKey,
      week_label: newPlanWeek.trim() || 'Minggu Ini',
      title: newPlanTitle.trim(),
      items: [],
      budget_mappings: [],
    });
    setNewPlanTitle('');
    await loadShoppingPlans();
  };

  const handleCreateDistributionPlan = async (e: FormEvent) => {
    e.preventDefault();
    if (!newDistTitle.trim()) return;
    await catatuApi.createShoppingPlan({
      period_key: periodKey,
      week_label: `DIST|${newDistTag.trim() || 'Umum'}`,
      title: newDistTitle.trim(),
      items: [],
      budget_mappings: [],
    });
    setNewDistTitle('');
    await loadShoppingPlans();
  };

  const handleAddShoppingItem = async (plan: WeeklyShoppingPlan) => {
    const text = (newItemTextByPlan[plan.id] ?? '').trim();
    if (!text) return;
    const estAmt = Number(newItemAmtByPlan[plan.id] || 0);
    const nextItems = [
      ...plan.items,
      {
        id: `si_${Date.now()}`,
        name: text,
        ...(estAmt > 0 ? { estimated_amount: estAmt } : {}),
        done: false,
      },
    ];
    await catatuApi.updateShoppingPlan(plan.id, { items: nextItems });
    setNewItemTextByPlan((p) => ({ ...p, [plan.id]: '' }));
    setNewItemAmtByPlan((p) => ({ ...p, [plan.id]: '' }));
    await loadShoppingPlans();
  };

  const handleRemoveShoppingItem = async (plan: WeeklyShoppingPlan, itemId: string) => {
    const nextItems = plan.items.filter((it) => it.id !== itemId);
    await catatuApi.updateShoppingPlan(plan.id, { items: nextItems });
    await loadShoppingPlans();
  };

  const handleToggleShoppingItem = async (plan: WeeklyShoppingPlan, itemId: string) => {
    const nextItems = plan.items.map((it) =>
      it.id === itemId ? { ...it, done: !it.done } : it,
    );
    await catatuApi.updateShoppingPlan(plan.id, { items: nextItems });
    await loadShoppingPlans();
  };

  const handleAddBudgetMapping = async (plan: WeeklyShoppingPlan) => {
    const coaId = mapCoaByPlan[plan.id] || expenseCoas[0]?.id || '';
    const amt = Number(mapAmtByPlan[plan.id] || 0);
    const coa = expenseCoas.find((c) => c.id === coaId);
    if (!coa || amt <= 0) return;
    const nextMaps: ShoppingBudgetMapping[] = [
      ...plan.budget_mappings,
      { coa_id: coa.id, coa_name: coa.name, custom_amount: amt },
    ];
    await catatuApi.updateShoppingPlan(plan.id, { budget_mappings: nextMaps });
    setMapAmtByPlan((p) => ({ ...p, [plan.id]: '' }));
    await loadShoppingPlans();
  };

  const handleRemoveBudgetMapping = async (plan: WeeklyShoppingPlan, idx: number) => {
    const nextMaps = plan.budget_mappings.filter((_, i) => i !== idx);
    await catatuApi.updateShoppingPlan(plan.id, { budget_mappings: nextMaps });
    await loadShoppingPlans();
  };

  const unallocated = totalIncome - totalBudget;

  const renderPlanCard = (plan: WeeklyShoppingPlan, isDistribution: boolean) => {
    const badgeLabel = isDistribution
      ? plan.week_label.replace(/^DIST\|/, '') || 'Distribusi'
      : plan.week_label;
    const itemsTotal = plan.items.reduce((s, it) => s + (it.estimated_amount ?? 0), 0);
    const displayTotal = plan.total_mapped_budget > 0 ? plan.total_mapped_budget : itemsTotal;

    return (
      <section
        key={plan.id}
        className="space-y-2.5 rounded-[20px] border border-[#E8DFD5] bg-white p-4 shadow-sm"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                isDistribution
                  ? 'bg-[#FBEAE3] text-[#A63D17]'
                  : 'bg-[#FEF3C7] text-[#92400E]'
              }`}
            >
              {badgeLabel}
            </span>
            <h4 className="mt-1 text-[14px] font-bold text-[#2B1E20]">{plan.title}</h4>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[12.5px] font-bold text-[#1E6B43]">
              {formatIdr(displayTotal, hideAmounts)}
            </span>
            <button
              type="button"
              onClick={async () => {
                await catatuApi.deleteShoppingPlan(plan.id);
                await loadShoppingPlans();
              }}
              className="p-1 text-[#8B817C]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Checklist Item Free-Text */}
        <div className="space-y-1">
          {plan.items.map((it) => (
            <div
              key={it.id}
              className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF6F0] px-2.5 py-1.5 text-[12px]"
            >
              <button
                type="button"
                onClick={() => void handleToggleShoppingItem(plan, it.id)}
                className="flex min-w-0 flex-1 items-center gap-2 text-left"
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    it.done ? 'border-[#1E6B43] bg-[#1E6B43] text-white' : 'border-[#D1C5B8]'
                  }`}
                >
                  {it.done && <Check className="h-3 w-3" />}
                </span>
                <span className={`truncate ${it.done ? 'line-through text-[#8B817C]' : 'text-[#2B1E20]'}`}>
                  {it.name}
                </span>
              </button>
              <div className="flex items-center gap-1.5">
                {it.estimated_amount && it.estimated_amount > 0 ? (
                  <span className="font-mono text-[11px] font-semibold text-[#2B1E20]">
                    {formatIdr(it.estimated_amount, hideAmounts)}
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => void handleRemoveShoppingItem(plan, it.id)}
                  className="text-[#8B817C] hover:text-red-600"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
          <div className="flex gap-1.5 pt-1">
            <input
              type="text"
              value={newItemTextByPlan[plan.id] ?? ''}
              onChange={(e) =>
                setNewItemTextByPlan((p) => ({ ...p, [plan.id]: e.target.value }))
              }
              placeholder={isDistribution ? '+ Tambah item distribusi...' : '+ Tambah item belanjaan...'}
              className="min-w-0 flex-1 rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-2.5 py-1.5 text-[11.5px]"
            />
            {isDistribution && (
              <input
                type="number"
                value={newItemAmtByPlan[plan.id] ?? ''}
                onChange={(e) =>
                  setNewItemAmtByPlan((p) => ({ ...p, [plan.id]: e.target.value }))
                }
                placeholder="Rp"
                className="w-24 rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-2 py-1.5 font-mono text-[11px]"
              />
            )}
            <button
              type="button"
              onClick={() => void handleAddShoppingItem(plan)}
              className="rounded-xl bg-[#2B1E20] px-3 py-1.5 text-[11px] font-semibold text-white"
            >
              Tambah
            </button>
          </div>
        </div>

        {/* Mapping Multiple Anggaran + Nominal Custom */}
        <div className="border-t border-[#F2EAE2] pt-2.5">
          <p className="mb-1.5 text-[11px] font-semibold text-[#6C625F]">
            {isDistribution
              ? 'Sumber Pos Anggaran (Multi-Pos & Nominal Custom)'
              : 'Sumber Anggaran (Multi-Pos & Nominal Custom)'}
          </p>
          <div className="space-y-1">
            {plan.budget_mappings.map((m, idx) => (
              <div
                key={`${m.coa_id}-${idx}`}
                className="flex items-center justify-between rounded-xl bg-[#F5EFE8] px-2.5 py-1.5 text-[11.5px]"
              >
                <span className="font-medium text-[#2B1E20]">{m.coa_name}</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#A63D17]">
                    {formatIdr(m.custom_amount, hideAmounts)}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleRemoveBudgetMapping(plan, idx)}
                    className="text-[#8B817C]"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-1.5">
            <select
              value={mapCoaByPlan[plan.id] || expenseCoas[0]?.id || ''}
              onChange={(e) =>
                setMapCoaByPlan((p) => ({ ...p, [plan.id]: e.target.value }))
              }
              className="min-w-0 flex-1 rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-2 py-1.5 text-[11px]"
            >
              {expenseCoas.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              value={mapAmtByPlan[plan.id] ?? ''}
              onChange={(e) =>
                setMapAmtByPlan((p) => ({ ...p, [plan.id]: e.target.value }))
              }
              placeholder="Rp"
              className="w-24 rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-2 py-1.5 font-mono text-[11px]"
            />
            <button
              type="button"
              onClick={() => void handleAddBudgetMapping(plan)}
              className="rounded-xl bg-[#A63D17] px-2.5 py-1.5 text-[11px] font-semibold text-white"
            >
              + Pos
            </button>
          </div>
        </div>
      </section>
    );
  };

  return (
    <div className="flex flex-col gap-3.5 pb-2">
      {/* Hero Card: Total Anggaran Aktif */}
      <section className="rounded-[20px] border border-[#E8DFD5] bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[12px] font-medium text-[#6C625F]">Total Anggaran Aktif</span>
          <span className="rounded-full bg-[#DDF3E4] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E6B43]">
            {pct}% Terpakai
          </span>
        </div>
        <div className="mt-1 font-mono text-[26px] font-bold tracking-tight tabular-nums text-[#2B1E20]">
          {formatIdr(totalBudget, hideAmounts)}
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#F2EAE2]">
          <div
            className="h-full rounded-full bg-[#A63D17] transition-all"
            style={{ width: `${Math.max(4, pct)}%` }}
          />
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-[#F2EAE2] pt-2.5 text-[12px]">
          <div>
            <p className="text-[11px] text-[#6C625F]">Sudah Terpakai</p>
            <p className="font-mono font-bold tabular-nums text-[#2B1E20]">
              {formatIdr(totalSpent, hideAmounts)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-[#6C625F]">Sisa Tersedia</p>
            <p className="font-mono font-bold tabular-nums text-[#1E6B43]">
              {formatIdr(remaining, hideAmounts)}
            </p>
          </div>
        </div>
      </section>

      {/* Segmented Pills: Pengeluaran (-), Tabungan (+), Pemasukan (+), Belanja, Distribusi */}
      <div className="flex gap-1 overflow-x-auto rounded-full border border-[#E8DFD5] bg-[#F5EFE8] p-1 text-[11.5px]">
        {[
          { id: 'anggaran', label: `Pengeluaran (${budgets.length})` },
          { id: 'tabungan', label: `Tabungan (${savingsCoas.length})` },
          { id: 'pemasukan', label: `Pemasukan (${incomePlans.length})` },
          { id: 'belanja', label: `Belanja (${regularShoppingPlans.length})` },
          {
            id: 'saran',
            label: `${isHusband ? 'Distribusi' : 'Rincian'} (${(allocationPlan?.istri_items?.length ?? 0) + distributionPlans.length})`,
          },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() =>
              setSubTab(t.id as 'anggaran' | 'tabungan' | 'pemasukan' | 'belanja' | 'saran')
            }
            className={`shrink-0 rounded-full px-3 py-1.5 font-semibold transition ${
              subTab === t.id ? 'bg-white text-[#2B1E20] shadow-sm' : 'text-[#6C625F]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'tabungan' ? (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1 text-[12px]">
            <span className="font-semibold text-[#2B1E20]">
              Anggaran Positif · Tabungan ({savingsCoas.length} Pos)
            </span>
            <button
              type="button"
              onClick={onOpenCategories}
              className="font-semibold text-[#1E6B43]"
            >
              Atur Tabungan
            </button>
          </div>
          {savingsCoas.length === 0 ? (
            <div className="rounded-[18px] border border-[#E8DFD5] bg-white p-4 text-center text-[12px] text-[#6C625F]">
              Belum ada pos tabungan positif.
            </div>
          ) : (
            savingsCoas.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-[18px] border border-[#DDF3E4] bg-white p-3.5 shadow-xs"
              >
                <div>
                  <p className="text-[13.5px] font-bold text-[#2B1E20]">{s.name}</p>
                  <p className="text-[11px] text-[#6C625F]">
                    Target/bln: {formatIdr(s.monthly_budget ?? 0, hideAmounts)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[14px] font-bold text-[#1E6B43]">
                    +{formatIdr(s.balance ?? 0, hideAmounts)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditError(null);
                      setEditingCategory({
                        id: s.id,
                        kind: 'SAVINGS',
                        name: s.name,
                        amount: String(s.monthly_budget ?? 0),
                        adjustmentAmount: 0,
                        adjustmentNote: '',
                        clearAdjustment: false,
                      });
                    }}
                    aria-label={`Edit tabungan ${s.name}`}
                    className="rounded-full p-1.5 text-[#6C625F] hover:bg-[#FAF6F0]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      ) : subTab === 'pemasukan' ? (
        <section className="space-y-2.5">
          {/* Sumber Dana Pemasukan & Zero-Based Allocation */}
          <div className="flex items-center justify-between gap-3 rounded-[20px] border border-[#E8DFD5] bg-white px-4 py-3 shadow-xs">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#6C625F]">Sumber Dana Pemasukan</p>
              <p className="font-mono text-[16px] font-bold tabular-nums text-[#1E6B43]">
                {formatIdr(totalIncome, hideAmounts)}
              </p>
              <p className="text-[10.5px] text-[#6C625F]">
                Sisa belum teranggarkan:{' '}
                <span className={`font-mono font-bold ${unallocated < 0 ? 'text-red-700' : 'text-[#2B1E20]'}`}>
                  {formatIdr(unallocated, hideAmounts)}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenIncomeControl}
              className="shrink-0 rounded-full bg-[#1E6B43] px-3.5 py-2 text-[11.5px] font-semibold text-white"
            >
              Kelola Pemasukan
            </button>
          </div>

          <div className="flex items-center justify-between px-1 text-[12px]">
            <span className="font-semibold text-[#2B1E20]">
              Anggaran Positif · Pemasukan ({incomePlans.length} Item)
            </span>
          </div>
          {incomePlans.length === 0 ? (
            <div className="rounded-[18px] border border-[#E8DFD5] bg-white p-4 text-center text-[12px] text-[#6C625F]">
              Belum ada rencana pemasukan di siklus ini.
            </div>
          ) : (
            incomePlans.map((p) => (
              <div
                key={p.id}
                className="rounded-[18px] border border-[#DDF3E4] bg-white p-3.5 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[13.5px] font-bold text-[#2B1E20]">{p.title}</p>
                    <p className="text-[11px] text-[#6C625F]">
                      {p.coa_name} {p.is_recurring ? `· Berulang Tgl ${p.recurring_day}` : '· Sekali'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="text-right">
                      <p className="font-mono text-[13.5px] font-bold text-[#1E6B43]">
                        +{formatIdr(p.planned_amount, hideAmounts)}
                      </p>
                      <p className="text-[10.5px] text-[#6C625F]">
                        {p.status === 'RECEIVED' ? 'Sudah Masuk' : 'Proyeksi'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditError(null);
                        setEditingIncomePlan({
                          plan: p,
                          title: p.title,
                          amount: String(p.planned_amount),
                          isRecurring: p.is_recurring,
                          day: String(p.recurring_day ?? 28),
                        });
                      }}
                      aria-label={`Edit pemasukan ${p.title}`}
                      className="rounded-full p-1.5 text-[#6C625F] hover:bg-[#FAF6F0]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {(p.overrides?.length ?? 0) > 0 && (
                  <div className="mt-2 space-y-1 border-t border-[#F2EAE2] pt-2">
                    {p.overrides?.map((ov) => (
                      <div
                        key={ov.effective_from}
                        className="flex items-center justify-between rounded-lg bg-[#FAF6F0] px-2.5 py-1 text-[11px]"
                      >
                        <span className="text-[#6C625F]">
                          Intervensi mulai <strong>{ov.effective_from}</strong>
                          {ov.note ? ` · ${ov.note}` : ''}
                        </span>
                        <span className="font-mono font-bold text-[#1E6B43]">
                          {formatIdr(ov.amount, hideAmounts)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {p.is_recurring && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditError(null);
                      setInterventionTarget(p);
                      setIntAmount(String(p.planned_amount));
                      setIntNote('');
                    }}
                    className="mt-2 inline-flex items-center gap-1 rounded-full border border-[#DDF3E4] bg-[#FAF6F0] px-2.5 py-1 text-[11px] font-semibold text-[#1E6B43]"
                  >
                    <Plus className="h-3 w-3" /> Intervensi Nominal Bulan Depan
                  </button>
                )}
              </div>
            ))
          )}
        </section>
      ) : subTab === 'belanja' ? (
        <div className="space-y-3">
          {/* Form Tambah Card Belanja Mingguan */}
          <form
            onSubmit={handleCreateShoppingPlan}
            className="space-y-2 rounded-[20px] border border-[#E8DFD5] bg-white p-3.5 shadow-sm"
          >
            <div className="flex items-center gap-2 text-[13px] font-bold text-[#2B1E20]">
              <ShoppingCart className="h-4 w-4 text-[#A63D17]" />
              <span>Rencana Belanja Mingguan</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newPlanWeek}
                onChange={(e) => setNewPlanWeek(e.target.value)}
                placeholder="Minggu 1"
                className="w-24 rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-2.5 py-1.5 text-[12px]"
              />
              <input
                type="text"
                value={newPlanTitle}
                onChange={(e) => setNewPlanTitle(e.target.value)}
                required
                placeholder="Mis. Belanja Dapur & Beras"
                className="min-w-0 flex-1 rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-1.5 text-[12px]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#A63D17] px-3 py-1.5 text-[12px] font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </form>

          {regularShoppingPlans.map((plan) => renderPlanCard(plan, false))}
        </div>
      ) : subTab === 'saran' ? (
        <div className="space-y-3">
          {/* Form Buat Section Rencana Distribusi (Transfer Istri, Hak Suami, Lainnya) */}
          <form
            onSubmit={handleCreateDistributionPlan}
            className="space-y-2 rounded-[20px] border border-[#E8DFD5] bg-white p-3.5 shadow-sm"
          >
            <div className="flex items-center gap-2 text-[13px] font-bold text-[#2B1E20]">
              <Send className="h-4 w-4 text-[#A63D17]" />
              <span>Buat Section Rencana Distribusi</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newDistTag}
                onChange={(e) => setNewDistTag(e.target.value)}
                placeholder="Istri / Suami"
                className="w-24 rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-2.5 py-1.5 text-[12px]"
              />
              <input
                type="text"
                value={newDistTitle}
                onChange={(e) => setNewDistTitle(e.target.value)}
                required
                placeholder="Mis. Transfer Bulanan Istri / Hak Suami"
                className="min-w-0 flex-1 rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-1.5 text-[12px]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#A63D17] px-3 py-1.5 text-[12px] font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* Daftar Section Rencana Distribusi Custom */}
          {distributionPlans.map((plan) => renderPlanCard(plan, true))}
          {allocationPlan && (
            <section className="rounded-[20px] border border-[#E8DFD5] bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[14px] font-bold text-[#2B1E20]">
                    {isHusband ? 'Batch Transfer Istri' : 'Rincian Pembagian Transfer Suami'}
                  </h3>
                  <p className="text-[11px] text-[#6C625F]">
                    {isHusband
                      ? `Dari ${allocationPlan.payroll_coa.name} → ${allocationPlan.wife_target_coa.name}`
                      : 'Daftar pos anggaran untuk dipisah ke kantong tabungan'}
                  </p>
                </div>
                <span className="font-mono text-[13px] font-bold tabular-nums text-[#A63D17]">
                  {formatIdr(isHusband ? checkedTotal : allocationPlan.istri_total, hideAmounts)}
                </span>
              </div>

              <div className="mt-3 space-y-1.5">
                {allocationPlan.istri_items.map((item) => {
                  const key = `${item.kind}:${item.coa_id}:${item.name}`;
                  const checked = selectedIds[key] !== false;
                  return (
                    <label
                      key={key}
                      className="flex items-center justify-between rounded-xl border border-[#F2EAE2] bg-[#FAF6F0] px-3 py-2 text-[12px]"
                    >
                      <span className="flex items-center gap-2">
                        {isHusband ? (
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setSelectedIds((p) => ({ ...p, [key]: e.target.checked }))
                            }
                            className="h-4 w-4 accent-[#A63D17]"
                          />
                        ) : (
                          <Check className="h-3.5 w-3.5 text-[#1E6B43]" />
                        )}
                        <span className="font-medium text-[#2B1E20]">{item.name}</span>
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-[#2B1E20]">
                        {formatIdr(item.amount, hideAmounts)}
                      </span>
                    </label>
                  );
                })}
              </div>

              {batchFeedback && (
                <p
                  className={`mt-2.5 rounded-xl px-3 py-2 text-[11.5px] font-medium ${
                    batchFeedback.ok ? 'bg-[#DDF3E4] text-[#1E6B43]' : 'bg-red-50 text-red-700'
                  }`}
                >
                  {batchFeedback.msg}
                </p>
              )}

              {isHusband && (
                <button
                  type="button"
                  disabled={busy || checkedIstriItems.length === 0}
                  onClick={async () => {
                    setBusy(true);
                    setBatchFeedback(null);
                    try {
                      const err = await onExecuteBatchTransfer(checkedIstriItems);
                      if (err) {
                        setBatchFeedback({ ok: false, msg: err });
                      } else {
                        setBatchFeedback({
                          ok: true,
                          msg: `Batch transfer ${formatIdr(checkedTotal)} berhasil dicatat.`,
                        });
                      }
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#A63D17] py-2.5 text-[12.5px] font-semibold text-white disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {busy
                    ? 'Memproses Transfer...'
                    : `Transfer Batch (${formatIdr(checkedTotal, hideAmounts)})`}
                </button>
              )}
            </section>
          )}

          {isHusband && allocationPlan && allocationPlan.unallocated_amount > 0 && (
            <section className="rounded-[20px] border border-[#E8DFD5] bg-[#FEF3C7]/55 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-[13px] font-bold text-[#92400E]">Sisa Belum Teranggarkan</h4>
                  <p className="mt-0.5 text-[11.5px] text-[#78350F]">
                    {allocationPlan.suami_needs_rescue
                      ? 'Hutang Suami melebihi saldo free wallet. Alihkan sisa ini ke wallet Suami.'
                      : 'Dana sisa siklus setelah seluruh pos anggaran & tagihan.'}
                  </p>
                </div>
                <span className="font-mono text-[14px] font-bold tabular-nums text-[#92400E]">
                  {formatIdr(allocationPlan.unallocated_amount, hideAmounts)}
                </span>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onRescueToSuami();
                  } finally {
                    setBusy(false);
                  }
                }}
                className="mt-3 w-full rounded-full bg-[#2B1E20] py-2 text-[12px] font-semibold text-white"
              >
                Amankan Sisa ke Wallet Suami
              </button>
            </section>
          )}
        </div>
      ) : (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-[12.5px] font-semibold text-[#2B1E20]">
              Kantong Pengeluaran ({budgets.length} Pos)
            </h3>
            <button
              type="button"
              onClick={onOpenCategories}
              className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#A63D17]"
            >
              <Sparkles className="h-3 w-3" /> Kelola Pos
            </button>
          </div>

          {budgets.map((b, idx) => {
            const Icon = ICONS[idx % ICONS.length];
            const colorCls = ICON_COLORS[idx % ICON_COLORS.length];
            const rem = Math.max(0, b.budget - b.spent);
            const barPct = b.budget > 0 ? Math.min(100, Math.round((b.spent / b.budget) * 100)) : 0;
            return (
              <div
                key={b.id}
                className="rounded-[20px] border border-[#E8DFD5] bg-white p-3.5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${colorCls}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-bold text-[#2B1E20]">{b.name}</p>
                      <p className="text-[11.5px] text-[#6C625F]">
                        Sisa {formatIdr(rem, hideAmounts)} · {b.holder_label}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="text-right font-mono text-[12px] font-semibold tabular-nums text-[#2B1E20]">
                      {hideAmounts ? '••••' : `${formatIdr(b.spent)} / ${formatCompact(b.budget)}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditError(null);
                        setEditingCategory({
                          id: b.id,
                          kind: 'EXPENSE',
                          name: b.name,
                          amount: String(b.base_budget ?? b.budget),
                          adjustmentAmount: b.adjustment_amount ?? 0,
                          adjustmentNote: b.adjustment_note ?? '',
                          clearAdjustment: false,
                        });
                      }}
                      aria-label={`Edit anggaran ${b.name}`}
                      className="rounded-full p-1 text-[#6C625F] hover:bg-[#FAF6F0]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F2EAE2]">
                  <div
                    className="h-full rounded-full bg-[#A63D17]"
                    style={{ width: `${barPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Modal Edit Anggaran Pengeluaran / Tabungan */}
      {editingCategory && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center"
          onClick={() => setEditingCategory(null)}
        >
          <form
            onSubmit={async (e: FormEvent) => {
              e.preventDefault();
              setSavingEdit(true);
              setEditError(null);
              try {
                const cleanAmt = Number(String(editingCategory.amount).replace(/[^\d]/g, '') || '0');
                const res = await moneyApi.updateCategory(editingCategory.id, {
                  name: editingCategory.name.trim(),
                  monthly_budget: Math.max(0, Math.round(cleanAmt)),
                  ...(editingCategory.clearAdjustment && periodKey
                    ? { clear_period_key: periodKey }
                    : {}),
                });
                if (res.error) {
                  setEditError(res.error);
                  return;
                }
                setEditingCategory(null);
                await onChanged();
              } finally {
                setSavingEdit(false);
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-3 rounded-[24px] border border-[#E8DFD5] bg-[#FAF6F0] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#2B1E20]">
                {editingCategory.kind === 'SAVINGS'
                  ? 'Edit Pos Tabungan'
                  : 'Edit Anggaran Pengeluaran'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCategory(null)}
                className="rounded-full p-1 text-[#6C625F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              type="text"
              value={editingCategory.name}
              onChange={(e) =>
                setEditingCategory((prev) => (prev ? { ...prev, name: e.target.value } : null))
              }
              required
              placeholder="Nama pos"
              className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 text-[13px]"
            />
            <div>
              <label className="text-[11px] font-semibold text-[#6C625F]">
                Anggaran Dasar per Bulan (Rp)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={editingCategory.amount}
                onChange={(e) =>
                  setEditingCategory((prev) => (prev ? { ...prev, amount: e.target.value } : null))
                }
                required
                placeholder="Nominal target bulanan (Rp)"
                className="mt-1 w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 font-mono text-[13px]"
              />
            </div>
            {editingCategory.adjustmentAmount !== 0 && (
              <div className="space-y-1.5 rounded-xl border border-[#E8DFD5] bg-white p-3 text-[11.5px]">
                <p className="text-[#6C625F]">
                  Penyesuaian siklus ini:{' '}
                  <strong className="font-mono text-[#A63D17]">
                    {editingCategory.adjustmentAmount > 0 ? '+' : ''}
                    {formatIdr(editingCategory.adjustmentAmount, hideAmounts)}
                  </strong>
                  {editingCategory.adjustmentNote ? ` (${editingCategory.adjustmentNote})` : ''}
                </p>
                <p className="text-[#2B1E20]">
                  Hasil Efektif:{' '}
                  <strong className="font-mono">
                    {formatIdr(
                      Math.max(
                        0,
                        Number(String(editingCategory.amount).replace(/[^\d]/g, '') || '0') +
                          (editingCategory.clearAdjustment ? 0 : editingCategory.adjustmentAmount),
                      ),
                      hideAmounts,
                    )}
                  </strong>
                </p>
                <label className="flex items-center gap-2 pt-1 font-medium text-[#2B1E20]">
                  <input
                    type="checkbox"
                    checked={editingCategory.clearAdjustment}
                    onChange={(e) =>
                      setEditingCategory((prev) =>
                        prev ? { ...prev, clearAdjustment: e.target.checked } : null,
                      )
                    }
                    className="accent-[#A63D17]"
                  />
                  Hapus penyesuaian siklus ini (kembalikan ke nominal dasar)
                </label>
              </div>
            )}
            {editError && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-[12px] text-red-700">{editError}</p>
            )}
            <button
              type="submit"
              disabled={savingEdit}
              className="w-full rounded-full bg-[#A63D17] py-2.5 text-[13px] font-semibold text-white"
            >
              {savingEdit ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </form>
        </div>
      )}

      {/* Modal Edit Anggaran Pemasukan */}
      {editingIncomePlan && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center"
          onClick={() => setEditingIncomePlan(null)}
        >
          <form
            onSubmit={async (e: FormEvent) => {
              e.preventDefault();
              setSavingEdit(true);
              setEditError(null);
              try {
                const res = await moneyApi.upsertIncomePlan({
                  id: editingIncomePlan.plan.id,
                  period_key: editingIncomePlan.plan.period_key,
                  coa_id: editingIncomePlan.plan.coa_id,
                  title: editingIncomePlan.title.trim(),
                  planned_amount: Math.max(
                    0,
                    Math.round(Number(editingIncomePlan.amount || 0)),
                  ),
                  is_recurring: editingIncomePlan.isRecurring,
                  recurring_day: Number(editingIncomePlan.day) || 28,
                });
                if (res.error) {
                  setEditError(res.error);
                  return;
                }
                setEditingIncomePlan(null);
                await onChanged();
              } finally {
                setSavingEdit(false);
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-3 rounded-[24px] border border-[#E8DFD5] bg-[#FAF6F0] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#2B1E20]">Edit Anggaran Pemasukan</h3>
              <button
                type="button"
                onClick={() => setEditingIncomePlan(null)}
                className="rounded-full p-1 text-[#6C625F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              type="text"
              value={editingIncomePlan.title}
              onChange={(e) =>
                setEditingIncomePlan((prev) => (prev ? { ...prev, title: e.target.value } : null))
              }
              required
              placeholder="Nama pemasukan"
              className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 text-[13px]"
            />
            <input
              type="number"
              value={editingIncomePlan.amount}
              onChange={(e) =>
                setEditingIncomePlan((prev) => (prev ? { ...prev, amount: e.target.value } : null))
              }
              required
              placeholder="Nominal target (Rp)"
              className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 font-mono text-[13px]"
            />
            <div className="flex items-center justify-between gap-2 text-[12px]">
              <label className="flex items-center gap-1.5 font-medium text-[#2B1E20]">
                <input
                  type="checkbox"
                  checked={editingIncomePlan.isRecurring}
                  onChange={(e) =>
                    setEditingIncomePlan((prev) =>
                      prev ? { ...prev, isRecurring: e.target.checked } : null,
                    )
                  }
                  className="accent-[#1E6B43]"
                />
                Berulang tiap siklus
              </label>
              {editingIncomePlan.isRecurring && (
                <input
                  type="number"
                  min={1}
                  max={28}
                  value={editingIncomePlan.day}
                  onChange={(e) =>
                    setEditingIncomePlan((prev) => (prev ? { ...prev, day: e.target.value } : null))
                  }
                  className="w-16 rounded-lg border border-[#E2D6C8] bg-white px-2 py-1 text-center font-mono text-[12px]"
                />
              )}
            </div>
            {editError && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-[12px] text-red-700">{editError}</p>
            )}
            <button
              type="submit"
              disabled={savingEdit}
              className="w-full rounded-full bg-[#1E6B43] py-2.5 text-[13px] font-semibold text-white"
            >
              {savingEdit ? 'Menyimpan...' : 'Simpan Pemasukan'}
            </button>
          </form>
        </div>
      )}
      {/* Modal Intervensi Nominal Bulan Depan (Kenaikan Gaji / Perubahan Rutin) */}
      {interventionTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center"
          onClick={() => setInterventionTarget(null)}
        >
          <form
            onSubmit={async (e: FormEvent) => {
              e.preventDefault();
              setSavingEdit(true);
              setEditError(null);
              try {
                const res = await moneyApi.addIncomeIntervention(interventionTarget.id, {
                  effective_from: intPeriod.trim(),
                  amount: Math.max(0, Math.round(Number(intAmount || 0))),
                  note: intNote.trim() || null,
                });
                if (res.error) {
                  setEditError(res.error);
                  return;
                }
                setInterventionTarget(null);
                await onChanged();
              } finally {
                setSavingEdit(false);
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-3 rounded-[24px] border border-[#E8DFD5] bg-[#FAF6F0] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[15px] font-bold text-[#2B1E20]">Intervensi Nominal Pemasukan</h3>
                <p className="text-[11.5px] text-[#6C625F]">{interventionTarget.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setInterventionTarget(null)}
                className="rounded-full p-1 text-[#6C625F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#6C625F]">
                Mulai Berlaku Siklus (YYYY-MM)
              </label>
              <input
                type="month"
                value={intPeriod}
                onChange={(e) => setIntPeriod(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 font-mono text-[13px]"
              />
            </div>
            <input
              type="number"
              value={intAmount}
              onChange={(e) => setIntAmount(e.target.value)}
              required
              placeholder="Nominal baru per bulan (Rp)"
              className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 font-mono text-[13px]"
            />
            <input
              type="text"
              value={intNote}
              onChange={(e) => setIntNote(e.target.value)}
              placeholder="Catatan (mis. Kenaikan Gaji Januari 2027)"
              className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 text-[13px]"
            />
            {editError && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-[12px] text-red-700">{editError}</p>
            )}
            <button
              type="submit"
              disabled={savingEdit}
              className="w-full rounded-full bg-[#1E6B43] py-2.5 text-[13px] font-semibold text-white"
            >
              {savingEdit ? 'Menyimpan...' : 'Simpan Intervensi Proyeksi'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
