import { useState, type FormEvent } from 'react';
import {
  ArrowLeftRight,
  Bike,
  ChevronRight,
  Lock,
  Pencil,
  PiggyBank,
  Plus,
  ShoppingBag,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import type { CoaOption } from '~/components/features/glow/types';
import { formatIdr, formatSignedIdr } from '../format';
import type { TvActivityItem, TvFamilyHealthPayload, TvWalletItem } from '../tv-health-types';
import { catatuApi } from './catatu-api';

interface CatatuLaporanTabProps {
  health: TvFamilyHealthPayload;
  expenseCoas: CoaOption[];
  hideAmounts: boolean;
  onOpenDetails: () => void;
  onOpenCategories: () => void;
  onOpenAddIncome: () => void;
  onOpenIncomeControl: () => void;
  onOpenSalaryTimeline: () => void;
  onChanged: () => Promise<void>;
}

const DOT_COLORS = ['bg-[#A63D17]', 'bg-[#6D28D9]', 'bg-[#D97706]', 'bg-[#1E6B43]'];

export function CatatuLaporanTab({
  health,
  expenseCoas,
  hideAmounts,
  onOpenDetails,
  onOpenCategories,
  onOpenAddIncome,
  onOpenIncomeControl,
  onOpenSalaryTimeline,
  onChanged,
}: CatatuLaporanTabProps) {
  const summary = health.summary;
  const totalWallet = health.wallets.reduce((s, w) => s + w.balance, 0);
  const savingsTarget = health.salary_metrics?.total_savings_target ?? 0;
  const totalDebt = summary.total_bills + summary.total_installments;
  const spentBudgets = health.budget_allocations.filter((b) => b.spent > 0);
  const totalSpent = spentBudgets.reduce((s, b) => s + b.spent, 0) || summary.total_spending;
  const incomePlus = summary.total_income;
  const remCommit = summary.remaining_after_commitment ?? 0;
  const isSurplus = remCommit >= 0;

  // Proyeksi Keuangan 6 Siklus Modal (klik card Total Harta)
  const [projectionOpen, setProjectionOpen] = useState(false);

  // Add Wallet Modal
  const [addWalletOpen, setAddWalletOpen] = useState(false);
  const [newWalletName, setNewWalletName] = useState('');
  const [newWalletDepo, setNewWalletDepo] = useState('');
  const [newWalletType, setNewWalletType] = useState<'CASH' | 'CREDIT'>('CASH');
  const [newWalletLimit, setNewWalletLimit] = useState('');
  const [savingWallet, setSavingWallet] = useState(false);
  const [walletError, setWalletError] = useState<string | null>(null);

  // Wallet Action Modal (Edit / Depo / Transfer Antar Wallet)
  const [activeWallet, setActiveWallet] = useState<TvWalletItem | null>(null);
  const [walletTab, setWalletTab] = useState<'edit' | 'depo' | 'transfer'>('depo');
  const [walletEditName, setWalletEditName] = useState('');
  const [walletDepoAmt, setWalletDepoAmt] = useState('');
  const [walletTransferTo, setWalletTransferTo] = useState('');
  const [walletTransferAmt, setWalletTransferAmt] = useState('');
  const [confirmDeleteWallet, setConfirmDeleteWallet] = useState(false);

  // Edit Transaction Modal
  const [editingTx, setEditingTx] = useState<TvActivityItem | null>(null);
  const [txCoaId, setTxCoaId] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txDesc, setTxDesc] = useState('');

  const handleAddWallet = async (e: FormEvent) => {
    e.preventDefault();
    if (!newWalletName.trim()) return;
    setSavingWallet(true);
    setWalletError(null);
    try {
      const res = await catatuApi.createWallet({
        name: newWalletName.trim(),
        wallet_type: newWalletType,
        initial_deposit: newWalletType === 'CASH' ? Number(newWalletDepo || 0) : 0,
        credit_limit: newWalletType === 'CREDIT' ? Number(newWalletLimit || 0) : undefined,
      });
      if (res.error) {
        setWalletError(res.error);
        return;
      }
      setAddWalletOpen(false);
      setNewWalletName('');
      setNewWalletDepo('');
      setNewWalletLimit('');
      setNewWalletType('CASH');
      await onChanged();
    } finally {
      setSavingWallet(false);
    }
  };

  const openWalletModal = (w: TvWalletItem) => {
    setActiveWallet(w);
    setWalletTab('depo');
    setWalletEditName(w.name);
    setWalletDepoAmt('');
    setConfirmDeleteWallet(false);
    setWalletError(null);
    const other = health.wallets.find((x) => x.id !== w.id);
    setWalletTransferTo(other?.id ?? '');
    setWalletTransferAmt('');
  };

  const handleWalletAction = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeWallet) return;
    setSavingWallet(true);
    try {
      if (walletTab === 'edit') {
        await catatuApi.updateWallet(activeWallet.id, { name: walletEditName.trim() });
      } else if (walletTab === 'depo') {
        await catatuApi.depositWallet(activeWallet.id, { amount: Number(walletDepoAmt) });
      } else {
        await catatuApi.transferWallets({
          from_coa_id: activeWallet.id,
          to_coa_id: walletTransferTo,
          amount: Number(walletTransferAmt),
        });
      }
      setActiveWallet(null);
      await onChanged();
    } finally {
      setSavingWallet(false);
    }
  };

  const openEditTx = (act: TvActivityItem) => {
    setEditingTx(act);
    setTxDesc(act.description);
    setTxAmount(String(act.amount));
    const matched = expenseCoas.find((c) => c.name.toLowerCase() === act.category_name.toLowerCase());
    setTxCoaId(matched?.id ?? expenseCoas[0]?.id ?? '');
  };

  const handleSaveTx = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingTx) return;
    await catatuApi.updateTransaction(editingTx.id, {
      target_coa_id: txCoaId || undefined,
      amount: Number(txAmount) || undefined,
      description: txDesc.trim() || undefined,
    });
    setEditingTx(null);
    await onChanged();
  };

  return (
    <div className="flex flex-col gap-3.5 pb-2">
      {/* 1. Total Harta Bersih (Klik -> Daftar Proyeksi 2 Bulan Lalu + 3 Bulan Depan) */}
      <button
        type="button"
        onClick={() => setProjectionOpen(true)}
        className="w-full rounded-[20px] border border-[#E8DFD5] bg-white p-4 text-left shadow-sm active:scale-[0.99]"
      >
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium text-[#6C625F]">Total Harta Bersih</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#DDF3E4] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E6B43]">
            Proyeksi 6 Siklus <ChevronRight className="h-3 w-3" />
          </span>
        </div>
        <div className="mt-1 font-mono text-[26px] font-bold tracking-tight tabular-nums text-[#2B1E20]">
          {formatIdr(summary.net_worth, hideAmounts)}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#F2EAE2] pt-2.5 text-[11.5px]">
          <div>
            <p className="text-[#6C625F]">Total Wallet</p>
            <p className="font-mono font-bold tabular-nums text-[#2B1E20]">
              {formatIdr(totalWallet, hideAmounts)}
            </p>
          </div>
          <div>
            <p className="text-[#6C625F]">Target Tabungan</p>
            <p className="font-mono font-bold tabular-nums text-[#1E6B43]">
              {formatIdr(savingsTarget, hideAmounts)}
            </p>
          </div>
          <div>
            <p className="text-[#6C625F]">Total Hutang</p>
            <p className="font-mono font-bold tabular-nums text-[#A63D17]">
              −{formatIdr(totalDebt, hideAmounts)}
            </p>
          </div>
        </div>
      </button>

      {/* 2. Dompet & Rekening (Horizontal Scroll Cards + Tambah Wallet + Klik Edit/Depo/Transfer) */}
      <section className="rounded-[20px] border border-[#E8DFD5] bg-white p-4 shadow-sm">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-[13.5px] font-bold text-[#2B1E20]">Dompet &amp; Rekening</h3>
          <button
            type="button"
            onClick={() => setAddWalletOpen(true)}
            className="inline-flex items-center gap-1 rounded-full bg-[#FAF6F0] px-2.5 py-1 text-[11px] font-semibold text-[#A63D17]"
          >
            <Plus className="h-3 w-3" /> Tambah Wallet
          </button>
        </div>
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {health.wallets.map((w, idx) => {
            if (w.is_credit) {
              const used = w.used_amount ?? 0;
              const isUsed = used > 0;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => openWalletModal(w)}
                  className={`min-w-[165px] shrink-0 rounded-[18px] p-3.5 text-left transition active:scale-[0.98] ${
                    isUsed
                      ? 'border-2 border-red-500 bg-red-50/45 text-[#2B1E20]'
                      : 'border border-[#D6D0C8] bg-[#F1EFEA] text-[#57534E] opacity-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span>Wallet Kredit</span>
                    <span className="font-semibold">
                      {isUsed ? 'Terpakai' : '0% Dipakai'}
                    </span>
                  </div>
                  <p className="mt-2 truncate text-[12px] font-medium">{w.name}</p>
                  <p
                    className={`mt-0.5 font-mono text-[16px] font-bold tabular-nums ${
                      isUsed ? 'text-red-700' : 'text-[#57534E]'
                    }`}
                  >
                    {isUsed ? `−${formatIdr(used, hideAmounts)}` : formatIdr(0, hideAmounts)}
                  </p>
                  <p className="mt-1 text-[10.5px] text-[#6C625F]">
                    Limit {formatIdr(w.credit_limit ?? 0, hideAmounts)}
                  </p>
                </button>
              );
            }
            const isFirst = idx === 0;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => openWalletModal(w)}
                className={`min-w-[155px] shrink-0 rounded-[18px] p-3.5 text-left active:scale-[0.98] ${
                  isFirst ? 'bg-[#FCE99F]/75 text-[#2B1E20]' : 'bg-[#EDE9FE]/80 text-[#2B1E20]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] text-[#57534E]">
                  <span>{isFirst ? 'Dompet Utama' : 'Rekening'}</span>
                  {isFirst && <Lock className="h-3.5 w-3.5 text-[#78350F]" />}
                </div>
                <p className="mt-2 truncate text-[12px] font-medium text-[#4A413E]">{w.name}</p>
                <p className="mt-0.5 font-mono text-[16px] font-bold tabular-nums text-[#2B1E20]">
                  {formatIdr(w.balance, hideAmounts)}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Target Tabungan */}
      {savingsTarget > 0 && (
        <section className="rounded-[20px] border border-[#E8DFD5] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EDE9FE] text-[#6D28D9]">
                <PiggyBank className="h-4 w-4" />
              </div>
              <h3 className="text-[13.5px] font-bold text-[#2B1E20]">Target Tabungan</h3>
            </div>
            <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-[11px] font-semibold text-[#6D28D9]">
              Target/bln
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EDE9FE]">
            <div className="h-full w-2/3 rounded-full bg-[#7C3AED]" />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11.5px]">
            <span className="text-[#6C625F]">Target Siklus</span>
            <span className="font-mono font-bold tabular-nums text-[#2B1E20]">
              {formatIdr(savingsTarget, hideAmounts)}/bln
            </span>
          </div>
        </section>
      )}

      {/* 4. Statistik Keuangan */}
      <section className="rounded-[20px] border border-[#E8DFD5] bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-[13.5px] font-bold text-[#2B1E20]">Statistik Keuangan</h3>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              isSurplus ? 'bg-[#DDF3E4] text-[#1E6B43]' : 'bg-red-100 text-red-700'
            }`}
          >
            {isSurplus ? 'Surplus' : 'Defisit'}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl bg-[#FAF6F0] p-3">
            <div className="flex items-center justify-between gap-1">
              <p className="text-[11px] text-[#6C625F]">● Pemasukan</p>
              <button
                type="button"
                onClick={onOpenIncomeControl}
                className="rounded-full bg-[#1E6B43] px-2.5 py-0.5 text-[10px] font-semibold text-white"
              >
                Kelola
              </button>
            </div>
            <p className="mt-1 font-mono text-[15px] font-bold tabular-nums text-[#1E6B43]">
              {formatIdr(incomePlus, hideAmounts)}
            </p>
            <div className="mt-1 flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenAddIncome}
                className="text-[10.5px] font-semibold text-[#1E6B43] underline"
              >
                + Catat
              </button>
              <button
                type="button"
                onClick={onOpenSalaryTimeline}
                className="text-[10.5px] font-semibold text-[#A63D17] underline"
              >
                Gaji Tetap
              </button>
            </div>
          </div>
          <div className="rounded-2xl bg-[#FAF6F0] p-3">
            <p className="text-[11px] text-[#6C625F]">● Pengeluaran</p>
            <p className="mt-1 font-mono text-[15px] font-bold tabular-nums text-[#2B1E20]">
              {formatIdr(summary.total_spending, hideAmounts)}
            </p>
          </div>
        </div>

        <div className="mt-3 space-y-1.5 border-t border-[#F2EAE2] pt-3 text-[12px]">
          <div className="flex justify-between">
            <span className="text-[#6C625F]">Saldo Masuk</span>
            <span className="font-mono font-bold tabular-nums text-[#1E6B43]">
              +{formatIdr(incomePlus, hideAmounts)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6C625F]">Saldo Terpakai</span>
            <span className="font-mono font-bold tabular-nums text-[#2B1E20]">
              −{formatIdr(summary.total_spending, hideAmounts)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6C625F]">Hutang &amp; Cicilan Aktif</span>
            <span className="font-mono font-bold tabular-nums text-[#2B1E20]">
              −{formatIdr(summary.total_installments, hideAmounts)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6C625F]">Tagihan Rutin &amp; Lainnya</span>
            <span className="font-mono font-bold tabular-nums text-[#2B1E20]">
              −{formatIdr(summary.total_bills, hideAmounts)}
            </span>
          </div>
          <div className="flex justify-between border-t border-[#F2EAE2] pt-2 font-bold">
            <span className="text-[#2B1E20]">Proyeksi Sisa Siklus</span>
            <span
              className={`font-mono tabular-nums ${
                remCommit < 0 ? 'text-red-700' : 'text-[#1E6B43]'
              }`}
            >
              {formatSignedIdr(remCommit, hideAmounts)}
            </span>
          </div>
        </div>
      </section>

      {/* 5. Distribusi Pengeluaran */}
      {spentBudgets.length > 0 && (
        <section className="rounded-[20px] border border-[#E8DFD5] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-[13.5px] font-bold text-[#2B1E20]">Distribusi Pengeluaran</h3>
            <span className="font-mono text-[12.5px] font-bold tabular-nums text-[#2B1E20]">
              {formatIdr(totalSpent, hideAmounts)}
            </span>
          </div>
          <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-[#F2EAE2]">
            {spentBudgets.slice(0, 4).map((b, i) => {
              const w = totalSpent > 0 ? Math.max(6, Math.round((b.spent / totalSpent) * 100)) : 25;
              return (
                <div
                  key={b.id}
                  className={DOT_COLORS[i % DOT_COLORS.length]}
                  style={{ width: `${w}%` }}
                />
              );
            })}
          </div>
          <div className="mt-3 space-y-1.5 text-[12px]">
            {spentBudgets.slice(0, 4).map((b, i) => {
              const pct = totalSpent > 0 ? Math.round((b.spent / totalSpent) * 100) : 0;
              return (
                <div key={b.id} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[#4A413E]">
                    <span className={`h-2 w-2 rounded-full ${DOT_COLORS[i % DOT_COLORS.length]}`} />
                    {b.name}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-[#2B1E20]">
                    {formatIdr(b.spent, hideAmounts)} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 6. Riwayat Transaksi (dengan aksi Edit) */}
      <section className="rounded-[20px] border border-[#E8DFD5] bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-[13.5px] font-bold text-[#2B1E20]">Riwayat Transaksi</h3>
          <span className="text-[11px] text-[#6C625F]">
            1-{Math.min(5, health.recent_activities.length)} dari {health.recent_activities.length}
          </span>
        </div>
        <div className="mt-2.5 space-y-2.5">
          {health.recent_activities.slice(0, 5).map((act, i) => {
            const Icon = i === 0 ? ShoppingBag : i === 1 ? Bike : Zap;
            return (
              <div key={act.id} className="flex items-center justify-between gap-2 text-[12.5px]">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F5EFE8] text-[#6C625F]">
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#2B1E20]">{act.description}</p>
                    <p className="text-[11px] text-[#6C625F]">
                      {act.date} · {act.category_name}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-mono font-bold tabular-nums text-[#2B1E20]">
                    −{formatIdr(act.amount, hideAmounts)}
                  </span>
                  <button
                    type="button"
                    onClick={() => openEditTx(act)}
                    aria-label="Edit transaksi"
                    className="p-1 text-[#6C625F]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-[#F2EAE2] pt-2.5">
          <button
            type="button"
            onClick={onOpenDetails}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#A63D17]"
          >
            Transaksi &amp; Rincian lainnya <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onOpenCategories}
            className="text-[11.5px] font-medium text-[#6C625F]"
          >
            Kelola Pos
          </button>
        </div>
      </section>

      {/* Modal Daftar Proyeksi 6 Siklus (2 Bulan Lalu + 1 Aktif + 3 Bulan Depan) */}
      {projectionOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center"
          onClick={() => setProjectionOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[84vh] w-full max-w-md overflow-y-auto rounded-[24px] border border-[#E8DFD5] bg-[#FAF6F0] p-5 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-[15px] font-bold text-[#2B1E20]">Proyeksi Keuangan (6 Siklus)</h3>
                <p className="text-[11px] text-[#6C625F]">2 bulan lalu · 1 aktif · 3 bulan depan</p>
              </div>
              <button
                type="button"
                onClick={() => setProjectionOpen(false)}
                className="rounded-full p-1 text-[#6C625F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2.5">
              {(health.monthly_projection ?? []).map((p) => (
                <div
                  key={p.period_key}
                  className={`rounded-2xl border bg-white p-3.5 text-[12px] ${
                    p.relation === 'CURRENT' ? 'border-[#A63D17]' : 'border-[#E8DFD5]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-[#2B1E20]">{p.label}</span>
                      <span className="ml-2 text-[10.5px] text-[#6C625F]">{p.cycle_label}</span>
                    </div>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        p.net_surplus < 0 ? 'text-red-700' : 'text-[#1E6B43]'
                      }`}
                    >
                      {p.status === 'PRE_RECORDING'
                        ? '--'
                        : formatSignedIdr(p.net_surplus, hideAmounts)}
                    </span>
                  </div>
                  {p.notes.length > 0 && (
                    <p className="mt-1 text-[11px] text-[#6C625F]">{p.notes.join(' · ')}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah Wallet */}
      {addWalletOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center"
          onClick={() => setAddWalletOpen(false)}
        >
          <form
            onSubmit={handleAddWallet}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-3 rounded-[24px] border border-[#E8DFD5] bg-[#FAF6F0] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#2B1E20]">Tambah Dompet / Wallet</h3>
              <button
                type="button"
                onClick={() => setAddWalletOpen(false)}
                className="rounded-full p-1 text-[#6C625F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 rounded-full border border-[#E8DFD5] bg-white p-1 text-[12px]">
              <button
                type="button"
                onClick={() => setNewWalletType('CASH')}
                className={`rounded-full py-1.5 font-semibold ${
                  newWalletType === 'CASH' ? 'bg-[#A63D17] text-white' : 'text-[#6C625F]'
                }`}
              >
                Dompet / Bank
              </button>
              <button
                type="button"
                onClick={() => setNewWalletType('CREDIT')}
                className={`rounded-full py-1.5 font-semibold ${
                  newWalletType === 'CREDIT' ? 'bg-red-700 text-white' : 'text-[#6C625F]'
                }`}
              >
                Wallet Kredit (CC)
              </button>
            </div>
            <input
              type="text"
              value={newWalletName}
              onChange={(e) => setNewWalletName(e.target.value)}
              required
              placeholder={
                newWalletType === 'CREDIT'
                  ? 'Nama kartu kredit (mis. CC Bank Mega)'
                  : 'Nama dompet (mis. Kantong Suami / BCA)'
              }
              className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 text-[13px]"
            />
            {newWalletType === 'CREDIT' ? (
              <input
                type="number"
                value={newWalletLimit}
                onChange={(e) => setNewWalletLimit(e.target.value)}
                required
                placeholder="Limit Kartu Kredit (Rp)"
                className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 font-mono text-[13px]"
              />
            ) : (
              <input
                type="number"
                value={newWalletDepo}
                onChange={(e) => setNewWalletDepo(e.target.value)}
                placeholder="Saldo awal opsional (Rp)"
                className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 font-mono text-[13px]"
              />
            )}
            {walletError && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-[12px] text-red-700">{walletError}</p>
            )}
            <button
              type="submit"
              disabled={savingWallet}
              className="w-full rounded-full bg-[#A63D17] py-2.5 text-[13px] font-semibold text-white"
            >
              {savingWallet ? 'Menyimpan...' : 'Simpan Dompet'}
            </button>
          </form>
        </div>
      )}

      {/* Modal Edit Wallet / Depo Saldo / Transfer Antar Wallet */}
      {activeWallet && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center"
          onClick={() => setActiveWallet(null)}
        >
          <form
            onSubmit={handleWalletAction}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-3 rounded-[24px] border border-[#E8DFD5] bg-[#FAF6F0] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[15px] font-bold text-[#2B1E20]">{activeWallet.name}</h3>
                <p className="font-mono text-[12px] text-[#6C625F]">
                  Saldo: {formatIdr(activeWallet.balance, hideAmounts)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveWallet(null)}
                className="rounded-full p-1 text-[#6C625F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 rounded-full border border-[#E8DFD5] bg-[#F5EFE8] p-1 text-[11.5px]">
              {[
                { id: 'depo', label: 'Depo Saldo' },
                { id: 'transfer', label: 'Transfer' },
                { id: 'edit', label: 'Edit Nama' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setWalletTab(t.id as 'edit' | 'depo' | 'transfer')}
                  className={`rounded-full py-1.5 font-semibold ${
                    walletTab === t.id ? 'bg-white text-[#2B1E20] shadow-xs' : 'text-[#6C625F]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {walletTab === 'depo' ? (
              <input
                type="number"
                value={walletDepoAmt}
                onChange={(e) => setWalletDepoAmt(e.target.value)}
                required
                placeholder="Nominal depo masuk (Rp)"
                className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 font-mono text-[13px]"
              />
            ) : walletTab === 'transfer' ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[12px] text-[#6C625F]">
                  <ArrowLeftRight className="h-3.5 w-3.5 text-[#A63D17]" />
                  <span>Tujuan Transfer</span>
                </div>
                <select
                  value={walletTransferTo}
                  onChange={(e) => setWalletTransferTo(e.target.value)}
                  className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 text-[13px]"
                >
                  {health.wallets
                    .filter((w) => w.id !== activeWallet.id)
                    .map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({formatIdr(w.balance, hideAmounts)})
                      </option>
                    ))}
                </select>
                <input
                  type="number"
                  value={walletTransferAmt}
                  onChange={(e) => setWalletTransferAmt(e.target.value)}
                  required
                  placeholder="Nominal transfer (Rp)"
                  className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 font-mono text-[13px]"
                />
              </div>
            ) : (
              <input
                type="text"
                value={walletEditName}
                onChange={(e) => setWalletEditName(e.target.value)}
                required
                className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 text-[13px]"
              />
            )}

            {walletError && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-[12px] text-red-700">{walletError}</p>
            )}
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={savingWallet}
                className="flex-1 rounded-full bg-[#A63D17] py-2.5 text-[13px] font-semibold text-white"
              >
                {savingWallet ? 'Memproses...' : 'Simpan'}
              </button>
              {confirmDeleteWallet ? (
                <button
                  type="button"
                  disabled={savingWallet}
                  onClick={async () => {
                    if (!activeWallet) return;
                    setSavingWallet(true);
                    setWalletError(null);
                    try {
                      const res = await catatuApi.deleteWallet(activeWallet.id);
                      if (res.error) {
                        setWalletError(res.error);
                        return;
                      }
                      setActiveWallet(null);
                      await onChanged();
                    } finally {
                      setSavingWallet(false);
                    }
                  }}
                  className="rounded-full bg-red-700 px-4 py-2.5 text-[12px] font-semibold text-white"
                >
                  Yakin Hapus?
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteWallet(true)}
                  aria-label="Hapus Wallet"
                  className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12px] font-semibold text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Hapus
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Modal Edit Transaksi */}
      {editingTx && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center"
          onClick={() => setEditingTx(null)}
        >
          <form
            onSubmit={handleSaveTx}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-3 rounded-[24px] border border-[#E8DFD5] bg-[#FAF6F0] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#2B1E20]">Edit Transaksi</h3>
              <button
                type="button"
                onClick={() => setEditingTx(null)}
                className="rounded-full p-1 text-[#6C625F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <select
              value={txCoaId}
              onChange={(e) => setTxCoaId(e.target.value)}
              className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 text-[13px]"
            >
              {expenseCoas.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              value={txAmount}
              onChange={(e) => setTxAmount(e.target.value)}
              required
              className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 font-mono text-[13px]"
            />
            <input
              type="text"
              value={txDesc}
              onChange={(e) => setTxDesc(e.target.value)}
              required
              className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 text-[13px]"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#A63D17] py-2.5 text-[13px] font-semibold text-white"
            >
              Simpan Perubahan
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
