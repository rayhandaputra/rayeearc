import {
  Bike,
  ChevronRight,
  Lock,
  PiggyBank,
  ShoppingBag,
  Zap,
} from 'lucide-react';
import { formatIdr, formatSignedIdr } from '../format';
import type { TvFamilyHealthPayload } from '../tv-health-types';

interface CatatuLaporanTabProps {
  health: TvFamilyHealthPayload;
  hideAmounts: boolean;
  onOpenDetails: () => void;
  onOpenCategories: () => void;
}

const DOT_COLORS = ['bg-[#A63D17]', 'bg-[#6D28D9]', 'bg-[#D97706]', 'bg-[#1E6B43]'];

export function CatatuLaporanTab({
  health,
  hideAmounts,
  onOpenDetails,
  onOpenCategories,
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

  return (
    <div className="flex flex-col gap-3.5 pb-2">
      {/* 1. Total Harta Bersih */}
      <section className="rounded-[20px] border border-[#E8DFD5] bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium text-[#6C625F]">Total Harta Bersih</span>
          <span className="rounded-full bg-[#DDF3E4] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E6B43]">
            Aset − Hutang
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
      </section>

      {/* 2. Dompet & Rekening (Horizontal Scroll Cards) */}
      <section className="rounded-[20px] border border-[#E8DFD5] bg-white p-4 shadow-sm">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-[13.5px] font-bold text-[#2B1E20]">Dompet &amp; Rekening</h3>
          <span className="text-[11px] text-[#6C625F]">
            {health.wallets.length} dompet · {formatIdr(totalWallet, hideAmounts)}
          </span>
        </div>
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {health.wallets.map((w, idx) => {
            const isFirst = idx === 0;
            return (
              <div
                key={w.id}
                className={`min-w-[155px] shrink-0 rounded-[18px] p-3.5 ${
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
              </div>
            );
          })}
          {health.hot_money && (
            <div className="min-w-[155px] shrink-0 rounded-[18px] bg-[#EDE9FE]/80 p-3.5 text-[#2B1E20]">
              <div className="flex items-center justify-between text-[11px] text-[#5B21B6]">
                <span>Keluarga</span>
              </div>
              <p className="mt-2 truncate text-[12px] font-medium text-[#4A413E]">CC Bank Mega</p>
              <p className="mt-0.5 font-mono text-[16px] font-bold tabular-nums text-[#2B1E20]">
                {formatIdr(health.hot_money.used_balance, hideAmounts)}
              </p>
            </div>
          )}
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
            <p className="text-[11px] text-[#6C625F]">● Pemasukan</p>
            <p className="mt-1 font-mono text-[15px] font-bold tabular-nums text-[#1E6B43]">
              {formatIdr(incomePlus, hideAmounts)}
            </p>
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

      {/* 6. Riwayat Transaksi */}
      <section className="rounded-[20px] border border-[#E8DFD5] bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-[13.5px] font-bold text-[#2B1E20]">Riwayat Transaksi</h3>
          <span className="text-[11px] text-[#6C625F]">
            1-{Math.min(3, health.recent_activities.length)} dari {health.recent_activities.length}
          </span>
        </div>
        <div className="mt-2.5 space-y-2.5">
          {health.recent_activities.slice(0, 3).map((act, i) => {
            const Icon = i === 0 ? ShoppingBag : i === 1 ? Bike : Zap;
            return (
              <div key={act.id} className="flex items-center justify-between gap-3 text-[12.5px]">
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
                <span className="shrink-0 font-mono font-bold tabular-nums text-[#2B1E20]">
                  −{formatIdr(act.amount, hideAmounts)}
                </span>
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
    </div>
  );
}
