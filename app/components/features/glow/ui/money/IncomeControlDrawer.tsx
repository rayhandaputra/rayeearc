import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Pencil, Plus, Repeat, RotateCcw, Trash2, Wallet, X } from 'lucide-react';
import { moneyApi } from '~/modules/glow/api';
import type { CoaOption, FamilyMemberOption } from '../../types';
import { idr } from './format';

export interface IncomeSourceItem {
  id: string;
  name: string;
  code: string;
  monthly_budget: number;
  fund_holder_user_id: string | null;
  default_wallet_coa_id: string | null;
  is_family_budget: boolean;
}

export interface IncomePlanItem {
  id: string;
  period_key: string;
  coa_id: string;
  coa_name: string;
  title: string;
  planned_amount: number;
  received_amount: number;
  remaining_amount: number;
  expected_date: string | null;
  holder_user_id: string | null;
  target_wallet_coa_id: string | null;
  target_wallet_name: string | null;
  is_recurring: boolean;
  recurring_day: number;
  overrides?: Array<{ effective_from: string; amount: number; note?: string | null }>;
  status: 'PROJECTED' | 'PARTIAL' | 'RECEIVED' | 'CANCELLED';
  linked_journal_id: string | null;
}

export interface IncomeJournalItem {
  id: string;
  journal_date: string;
  reference_type: string;
  reference_id: string | null;
  description: string;
  recorded_by: string | null;
  coa_id: string;
  coa_name: string;
  wallet_coa_id: string;
  wallet_name: string;
  amount: number;
}

export interface IncomeControlResponse {
  period: {
    year: number;
    month: number;
    period_key: string;
    cycle_label: string;
    start_date: string;
    end_date: string;
  };
  sources: IncomeSourceItem[];
  plans: IncomePlanItem[];
  journals: IncomeJournalItem[];
  summary: {
    planned_income_total: number;
    received_income_total: number;
    unreceived_projected_income: number;
    total_expense_budget: number;
    total_savings_target: number;
    total_planned_outflow: number;
    allocation_gap: number;
  };
}

interface IncomeControlDrawerProps {
  open: boolean;
  onClose: () => void;
  year: number;
  month: number;
  scope: 'family' | 'person';
  assetCoas: CoaOption[];
  familyMembers: FamilyMemberOption[];
  onChanged: () => void;
}

export function IncomeControlDrawer({
  open,
  onClose,
  year,
  month,
  scope,
  assetCoas,
  familyMembers,
  onChanged,
}: IncomeControlDrawerProps) {
  const [subTab, setSubTab] = useState<'plans' | 'journals' | 'sources'>('plans');
  const [data, setData] = useState<IncomeControlResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  // Plan form
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [planCoaId, setPlanCoaId] = useState('');
  const [planTitle, setPlanTitle] = useState('');
  const [planAmount, setPlanAmount] = useState('');
  const [planWalletId, setPlanWalletId] = useState('');
  const [planHolderId, setPlanHolderId] = useState<string>('');
  const [planRecurring, setPlanRecurring] = useState(false);
  const [planDay, setPlanDay] = useState('28');

  // Confirm partial/full
  const [confirmPlan, setConfirmPlan] = useState<IncomePlanItem | null>(null);
  const [confirmAmt, setConfirmAmt] = useState('');
  const [confirmWalletId, setConfirmWalletId] = useState('');
  const [confirmDate, setConfirmDate] = useState(() => new Date().toISOString().slice(0, 10));

  // Source form
  const [srcName, setSrcName] = useState('');
  const [srcTarget, setSrcTarget] = useState('');
  const [srcHolder, setSrcHolder] = useState('');
  const [srcWallet, setSrcWallet] = useState('');

  // Edit journal
  const [editJournal, setEditJournal] = useState<IncomeJournalItem | null>(null);
  const [ejAmount, setEjAmount] = useState('');
  const [ejCoaId, setEjCoaId] = useState('');
  const [ejWalletId, setEjWalletId] = useState('');
  const [ejDate, setEjDate] = useState('');
  const [ejNote, setEjNote] = useState('');

  const loadData = async () => {
    setLoading(true);
    setErrMsg(null);
    const res = await moneyApi.getIncomeControl({ year, month, scope });
    if (res.error) setErrMsg(res.error);
    if (res.data) {
      setData(res.data);
      if (!planCoaId && res.data.sources[0]) {
        setPlanCoaId(res.data.sources[0].id);
      }
      if (!planWalletId && assetCoas[0]) {
        setPlanWalletId(assetCoas[0].id);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    if (open) void loadData();
  }, [open, year, month, scope]);

  if (!open) return null;

  const handleSavePlan = async (e: FormEvent) => {
    e.preventDefault();
    if (!data || !planTitle.trim() || !Number(planAmount)) return;
    setBusyId('save-plan');
    setErrMsg(null);
    try {
      const res = await moneyApi.upsertIncomePlan({
        id: editingPlanId ?? undefined,
        period_key: data.period.period_key,
        coa_id: planCoaId || data.sources[0]?.id || 'coa_03',
        title: planTitle.trim(),
        planned_amount: Number(planAmount),
        holder_user_id: planHolderId || null,
        target_wallet_coa_id: planWalletId || null,
        is_recurring: planRecurring,
        recurring_day: Number(planDay) || 28,
      });
      if (res.error) {
        setErrMsg(res.error);
        return;
      }
      setEditingPlanId(null);
      setPlanTitle('');
      setPlanAmount('');
      setPlanRecurring(false);
      await loadData();
      onChanged();
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!confirmPlan) return;
    setBusyId(confirmPlan.id);
    setErrMsg(null);
    try {
      const res = await moneyApi.confirmIncomePlan(confirmPlan.id, {
        amount: Number(confirmAmt) || undefined,
        received_date: confirmDate,
        wallet_coa_id: confirmWalletId || undefined,
      });
      if (res.error) {
        setErrMsg(res.error);
        return;
      }
      setConfirmPlan(null);
      await loadData();
      onChanged();
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateSource = async (e: FormEvent) => {
    e.preventDefault();
    if (!srcName.trim()) return;
    setBusyId('save-source');
    setErrMsg(null);
    try {
      const res = await moneyApi.createIncomeSource({
        name: srcName.trim(),
        monthly_budget: Number(srcTarget || 0),
        fund_holder_user_id: srcHolder || null,
        default_wallet_coa_id: srcWallet || null,
      });
      if (res.error) {
        setErrMsg(res.error);
        return;
      }
      setSrcName('');
      setSrcTarget('');
      await loadData();
      onChanged();
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveJournalEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editJournal) return;
    setBusyId(editJournal.id);
    setErrMsg(null);
    try {
      const res = await moneyApi.updateIncomeJournal(editJournal.id, {
        coa_id: ejCoaId,
        wallet_coa_id: ejWalletId,
        amount: Number(ejAmount),
        income_date: ejDate,
        note: ejNote,
      });
      if (res.error) {
        setErrMsg(res.error);
        return;
      }
      setEditJournal(null);
      await loadData();
      onChanged();
    } finally {
      setBusyId(null);
    }
  };

  const summary = data?.summary;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] border border-[#E8DFD5] bg-[#FAF6F0] shadow-2xl sm:rounded-[24px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E8DFD5] bg-white px-5 py-3.5">
          <div>
            <h2 className="text-[15.5px] font-bold text-[#2B1E20]">Kelola Pemasukan &amp; Siklus</h2>
            <p className="text-[11px] text-[#6C625F]">
              {data?.period.cycle_label ?? 'Siklus Aktif'} · Kontrol Sumber Dana &amp; Alokasi
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2D6C8] text-[#6C625F]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="glow-scroll flex-1 space-y-3.5 overflow-y-auto p-4">
          {errMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
              {errMsg}
            </div>
          )}

          {/* Zero-Based Allocation Banner */}
          {summary && (
            <div className="rounded-[20px] border border-[#E8DFD5] bg-white p-3.5 shadow-xs">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-[#FAF6F0] p-2">
                  <p className="text-[10px] text-[#6C625F]">Rencana Masuk</p>
                  <p className="mt-0.5 font-mono text-[12.5px] font-bold text-[#2B1E20]">
                    {idr(summary.planned_income_total)}
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF6F0] p-2">
                  <p className="text-[10px] text-[#6C625F]">Sudah Cair</p>
                  <p className="mt-0.5 font-mono text-[12.5px] font-bold text-[#1E6B43]">
                    {idr(summary.received_income_total)}
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF6F0] p-2">
                  <p className="text-[10px] text-[#6C625F]">Sisa Alokasi</p>
                  <p
                    className={`mt-0.5 font-mono text-[12.5px] font-bold ${
                      summary.allocation_gap < 0 ? 'text-red-700' : 'text-[#1E6B43]'
                    }`}
                  >
                    {summary.allocation_gap >= 0 ? '+' : ''}
                    {idr(summary.allocation_gap)}
                  </p>
                </div>
              </div>
              <p className="mt-2 text-[11px] text-[#6C625F]">
                Target Anggaran + Tabungan: <strong>{idr(summary.total_planned_outflow)}</strong>
              </p>
            </div>
          )}

          {/* 3 Sub-Tabs */}
          <div className="grid grid-cols-3 rounded-full border border-[#E8DFD5] bg-[#F5EFE8] p-1 text-[11.5px]">
            {[
              { id: 'plans', label: `Rencana (${data?.plans.length ?? 0})` },
              { id: 'journals', label: `Riwayat (${data?.journals.length ?? 0})` },
              { id: 'sources', label: `Sumber (${data?.sources.length ?? 0})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id as 'plans' | 'journals' | 'sources')}
                className={`rounded-full py-1.5 font-semibold transition ${
                  subTab === t.id ? 'bg-white text-[#2B1E20] shadow-xs' : 'text-[#6C625F]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {loading && !data ? (
            <p className="py-6 text-center text-[12px] text-[#8B817C]">Memuat data pemasukan...</p>
          ) : subTab === 'plans' ? (
            <div className="space-y-3">
              {/* List Plans */}
              {(data?.plans ?? []).map((p) => (
                <div
                  key={p.id}
                  className="rounded-[18px] border border-[#E8DFD5] bg-white p-3.5 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[13.5px] font-bold text-[#2B1E20]">{p.title}</span>
                        {p.is_recurring && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-[#EFE9E2] px-2 py-0.5 text-[10px] font-semibold text-[#6C625F]">
                            <Repeat className="h-2.5 w-2.5" /> Rutin Tgl {p.recurring_day}
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            p.status === 'RECEIVED'
                              ? 'bg-[#DDF3E4] text-[#1E6B43]'
                              : p.status === 'PARTIAL'
                                ? 'bg-[#FEF3C7] text-[#92400E]'
                                : 'bg-[#F5EFE8] text-[#6C625F]'
                          }`}
                        >
                          {p.status === 'RECEIVED'
                            ? 'Sudah Masuk'
                            : p.status === 'PARTIAL'
                              ? 'Sebagian'
                              : 'Proyeksi'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#6C625F]">
                        {p.coa_name} · Masuk ke: {p.target_wallet_name ?? 'Bank Payroll'}
                      </p>
                      <p className="mt-1 font-mono text-[13px] font-bold text-[#2B1E20]">
                        {idr(p.received_amount)} / {idr(p.planned_amount)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      {p.status !== 'RECEIVED' && (
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmPlan(p);
                            setConfirmAmt(String(p.remaining_amount || p.planned_amount));
                            setConfirmWalletId(p.target_wallet_coa_id || assetCoas[0]?.id || '');
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-[#1E6B43] px-3 py-1 text-[11px] font-semibold text-white"
                        >
                          <CheckCircle2 className="h-3 w-3" /> Konfirmasi Masuk
                        </button>
                      )}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPlanId(p.id);
                            setPlanCoaId(p.coa_id);
                            setPlanTitle(p.title);
                            setPlanAmount(String(p.planned_amount));
                            setPlanWalletId(p.target_wallet_coa_id ?? '');
                            setPlanHolderId(p.holder_user_id ?? '');
                            setPlanRecurring(p.is_recurring);
                            setPlanDay(String(p.recurring_day));
                          }}
                          className="p-1 text-[#6C625F]"
                          aria-label="Edit rencana"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await moneyApi.deleteIncomePlan(p.id);
                            await loadData();
                            onChanged();
                          }}
                          className="p-1 text-red-600"
                          aria-label="Hapus rencana"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Add / Edit Plan Form */}
              <form
                onSubmit={handleSavePlan}
                className="space-y-2.5 rounded-[18px] border border-[#E8DFD5] bg-white p-3.5"
              >
                <p className="text-[12.5px] font-bold text-[#2B1E20]">
                  {editingPlanId ? 'Edit Rencana Pemasukan' : '+ Tambah Rencana Pemasukan'}
                </p>
                <input
                  type="text"
                  value={planTitle}
                  onChange={(e) => setPlanTitle(e.target.value)}
                  required
                  placeholder="Nama pemasukan (mis. Gaji Tetap, Bonus, Bansos, Promo)"
                  className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 text-[12.5px]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={planAmount}
                    onChange={(e) => setPlanAmount(e.target.value)}
                    required
                    placeholder="Nominal Target (Rp)"
                    className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 font-mono text-[12.5px]"
                  />
                  <select
                    value={planCoaId}
                    onChange={(e) => setPlanCoaId(e.target.value)}
                    className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 text-[12px]"
                  >
                    {(data?.sources ?? []).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={planWalletId}
                    onChange={(e) => setPlanWalletId(e.target.value)}
                    className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 text-[12px]"
                  >
                    <option value="">Wallet tujuan default</option>
                    {assetCoas.map((w) => (
                      <option key={w.id} value={w.id}>
                        Masuk: {w.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={planHolderId}
                    onChange={(e) => setPlanHolderId(e.target.value)}
                    className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 text-[12px]"
                  >
                    <option value="">PIC: Keluarga (Semua)</option>
                    {familyMembers.map((m) => (
                      <option key={m.id} value={m.id}>
                        PIC: {m.member_label} ({m.name})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <label className="flex items-center gap-1.5 font-medium text-[#2B1E20]">
                    <input
                      type="checkbox"
                      checked={planRecurring}
                      onChange={(e) => setPlanRecurring(e.target.checked)}
                      className="accent-[#A63D17]"
                    />
                    Berulang otomatis tiap siklus
                  </label>
                  {planRecurring && (
                    <input
                      type="number"
                      min={1}
                      max={28}
                      value={planDay}
                      onChange={(e) => setPlanDay(e.target.value)}
                      className="w-16 rounded-lg border border-[#E2D6C8] bg-[#FAF6F0] px-2 py-1 text-center font-mono text-[12px]"
                      title="Tanggal masuk"
                    />
                  )}
                </div>
                <div className="flex gap-2">
                  {editingPlanId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPlanId(null);
                        setPlanTitle('');
                        setPlanAmount('');
                      }}
                      className="rounded-full border border-[#E2D6C8] px-4 py-2 text-[12px] font-semibold text-[#6C625F]"
                    >
                      Batal
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={busyId === 'save-plan'}
                    className="flex-1 rounded-full bg-[#A63D17] py-2 text-[12.5px] font-semibold text-white"
                  >
                    {editingPlanId ? 'Simpan Perubahan' : 'Simpan Rencana Pemasukan'}
                  </button>
                </div>
              </form>
            </div>
          ) : subTab === 'journals' ? (
            <div className="space-y-2.5">
              {(data?.journals ?? []).length === 0 ? (
                <p className="py-6 text-center text-[12px] text-[#8B817C]">
                  Belum ada kas pemasukan yang tercatat di siklus ini.
                </p>
              ) : (
                (data?.journals ?? []).map((j) => (
                  <div
                    key={j.id}
                    className="flex items-center justify-between gap-2 rounded-[16px] border border-[#E8DFD5] bg-white p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-bold text-[#2B1E20]">
                        {j.description || j.coa_name}
                      </p>
                      <p className="text-[11px] text-[#6C625F]">
                        {j.journal_date} · {j.coa_name} → {j.wallet_name}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-mono text-[13px] font-bold text-[#1E6B43]">
                        +{idr(j.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditJournal(j);
                          setEjAmount(String(j.amount));
                          setEjCoaId(j.coa_id);
                          setEjWalletId(j.wallet_coa_id);
                          setEjDate(j.journal_date);
                          setEjNote(j.description);
                        }}
                        className="p-1 text-[#6C625F]"
                        aria-label="Edit jurnal"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await moneyApi.reverseIncomeJournal(j.id);
                          await loadData();
                          onChanged();
                        }}
                        className="p-1 text-red-600"
                        title="Batalkan / Reversal jurnal"
                        aria-label="Batalkan jurnal"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {(data?.sources ?? []).map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-[16px] border border-[#E8DFD5] bg-white p-3.5"
                >
                  <div>
                    <p className="text-[13px] font-bold text-[#2B1E20]">{s.name}</p>
                    <p className="text-[11px] text-[#6C625F]">
                      {s.fund_holder_user_id
                        ? familyMembers.find((m) => m.id === s.fund_holder_user_id)?.member_label ??
                          'Personal'
                        : 'Keluarga'}
                      {s.default_wallet_coa_id
                        ? ` · Wallet: ${assetCoas.find((a) => a.id === s.default_wallet_coa_id)?.name ?? ''}`
                        : ''}
                    </p>
                  </div>
                  <span className="font-mono text-[12px] font-semibold text-[#2B1E20]">
                    {s.monthly_budget > 0 ? idr(s.monthly_budget) : 'Fleksibel'}
                  </span>
                </div>
              ))}

              <form
                onSubmit={handleCreateSource}
                className="space-y-2.5 rounded-[18px] border border-[#E8DFD5] bg-white p-3.5"
              >
                <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#2B1E20]">
                  <Plus className="h-3.5 w-3.5" /> Tambah Sumber Pemasukan Baru
                </p>
                <input
                  type="text"
                  value={srcName}
                  onChange={(e) => setSrcName(e.target.value)}
                  required
                  placeholder="Mis. Bonus Proyek, Bansos, Dividen Trading"
                  className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 text-[12.5px]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={srcTarget}
                    onChange={(e) => setSrcTarget(e.target.value)}
                    placeholder="Target/bln (opsional)"
                    className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 font-mono text-[12px]"
                  />
                  <select
                    value={srcHolder}
                    onChange={(e) => setSrcHolder(e.target.value)}
                    className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 text-[12px]"
                  >
                    <option value="">PIC: Keluarga</option>
                    {familyMembers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.member_label}
                      </option>
                    ))}
                  </select>
                </div>
                <select
                  value={srcWallet}
                  onChange={(e) => setSrcWallet(e.target.value)}
                  className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 text-[12px]"
                >
                  <option value="">Wallet tujuan default</option>
                  {assetCoas.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  disabled={busyId === 'save-source'}
                  className="w-full rounded-full bg-[#2B1E20] py-2 text-[12.5px] font-semibold text-white"
                >
                  Tambah Sumber Pemasukan
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Confirm Income Received Sub-Modal */}
      {confirmPlan && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setConfirmPlan(null)}
        >
          <form
            onSubmit={handleConfirmSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm space-y-3 rounded-[22px] border border-[#E8DFD5] bg-white p-5 shadow-2xl"
          >
            <h3 className="flex items-center gap-2 text-[14.5px] font-bold text-[#2B1E20]">
              <Wallet className="h-4 w-4 text-[#1E6B43]" /> Konfirmasi Kas Masuk
            </h3>
            <p className="text-[12px] text-[#6C625F]">{confirmPlan.title}</p>
            <input
              type="number"
              value={confirmAmt}
              onChange={(e) => setConfirmAmt(e.target.value)}
              required
              placeholder="Nominal diterima"
              className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 font-mono text-[13px]"
            />
            <select
              value={confirmWalletId}
              onChange={(e) => setConfirmWalletId(e.target.value)}
              className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 text-[12.5px]"
            >
              {assetCoas.map((w) => (
                <option key={w.id} value={w.id}>
                  Masuk ke: {w.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={confirmDate}
              onChange={(e) => setConfirmDate(e.target.value)}
              required
              className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 font-mono text-[12.5px]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmPlan(null)}
                className="rounded-full border border-[#E2D6C8] px-4 py-1.5 text-[12px]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={busyId === confirmPlan.id}
                className="rounded-full bg-[#1E6B43] px-4 py-1.5 text-[12px] font-semibold text-white"
              >
                Posting Kas Masuk
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Journal Sub-Modal */}
      {editJournal && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setEditJournal(null)}
        >
          <form
            onSubmit={handleSaveJournalEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm space-y-3 rounded-[22px] border border-[#E8DFD5] bg-white p-5 shadow-2xl"
          >
            <h3 className="text-[14.5px] font-bold text-[#2B1E20]">Koreksi Jurnal Pemasukan</h3>
            <input
              type="number"
              value={ejAmount}
              onChange={(e) => setEjAmount(e.target.value)}
              required
              className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 font-mono text-[13px]"
            />
            <select
              value={ejCoaId}
              onChange={(e) => setEjCoaId(e.target.value)}
              className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 text-[12.5px]"
            >
              {(data?.sources ?? []).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={ejWalletId}
              onChange={(e) => setEjWalletId(e.target.value)}
              className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 text-[12.5px]"
            >
              {assetCoas.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={ejDate}
              onChange={(e) => setEjDate(e.target.value)}
              required
              className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 font-mono text-[12.5px]"
            />
            <input
              type="text"
              value={ejNote}
              onChange={(e) => setEjNote(e.target.value)}
              placeholder="Catatan"
              className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 text-[12.5px]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditJournal(null)}
                className="rounded-full border border-[#E2D6C8] px-4 py-1.5 text-[12px]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={busyId === editJournal.id}
                className="rounded-full bg-[#A63D17] px-4 py-1.5 text-[12px] font-semibold text-white"
              >
                Simpan Koreksi
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
