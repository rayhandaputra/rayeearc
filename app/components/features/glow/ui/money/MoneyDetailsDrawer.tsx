import { useState } from 'react';
import { CreditCard, Flame, FolderKanban, Scale, X } from 'lucide-react';
import { moneyApi } from '~/modules/glow/api';
import type { FamilyMemberOption, MoneyDashboardPayload } from '../../types';
import { formatDateShort, idr } from './format';

interface MoneyDetailsDrawerProps {
  open: boolean;
  onClose: () => void;
  dashboard: MoneyDashboardPayload | null;
  scopeMode: 'family' | 'person';
  scopeUserId: string | null;
  familyMembers: FamilyMemberOption[];
  onChangeScope: (mode: 'family' | 'person', userId: string | null, memberLabel?: string) => void;
  onOpenOpeningBalance: () => void;
  onOpenCategories: () => void;
  onOpenSalaryTimeline: () => void;
  onOpenDebtCc: () => void;
  onChanged: () => void;
}

export function MoneyDetailsDrawer({
  open,
  onClose,
  dashboard,
  scopeMode,
  scopeUserId,
  familyMembers,
  onChangeScope,
  onOpenOpeningBalance,
  onOpenCategories,
  onOpenSalaryTimeline,
  onOpenDebtCc,
  onChanged,
}: MoneyDetailsDrawerProps) {
  const [confirmReverseId, setConfirmReverseId] = useState<string | null>(null);
  const [reversingId, setReversingId] = useState<string | null>(null);
  const [reverseErr, setReverseErr] = useState<string | null>(null);

  if (!open) return null;

  const formula = dashboard?.formula;
  const summary = dashboard?.summary;
  const hotMoney = dashboard?.hot_money;
  const isPreRecording = dashboard?.salary?.status === 'PRE_RECORDING';

  return (
    <div className="fixed inset-0 z-[55] flex justify-end bg-[#281c1d]/35 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-lg flex-col bg-[#f5f2ec] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e5ded6] bg-white px-5 py-4">
          <div>
            <h2 className="text-[17px] font-semibold text-[#2b1e20]">Rincian Keuangan</h2>
            <p className="text-[12px] text-[#6c625f]">
              {dashboard?.period?.cycle_label ?? 'Siklus berjalan'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup rincian"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e3dcd5] text-[#6c625f] hover:bg-[#efeae4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Scope Switcher: Keluarga / Suami / Istri */}
          <div className="rounded-2xl border border-[#e5ded6] bg-white p-3.5">
            <p className="mb-2 text-[11.5px] font-semibold uppercase tracking-wide text-[#8b817c]">
              Lihat Data
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onChangeScope('family', null)}
                className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium ${
                  scopeMode === 'family'
                    ? 'bg-[#281c1d] text-white'
                    : 'border border-[#e3dcd5] bg-[#faf8f5] text-[#4a413e]'
                }`}
              >
                Keluarga
              </button>
              {familyMembers.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onChangeScope('person', m.id, m.member_label)}
                  className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium ${
                    scopeMode === 'person' && scopeUserId === m.id
                      ? 'bg-[#281c1d] text-white'
                      : 'border border-[#e3dcd5] bg-[#faf8f5] text-[#4a413e]'
                  }`}
                >
                  {m.name} ({m.member_label})
                </button>
              ))}
            </div>
          </div>

          {/* Kartu Anggota (hanya saat scope Keluarga dan bukan pra-pencatatan) */}
          {scopeMode === 'family' && !isPreRecording && (dashboard?.member_cards?.length ?? 0) > 0 && (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {(dashboard?.member_cards ?? []).map((mc) => (
                <button
                  key={mc.id}
                  type="button"
                  onClick={() => onChangeScope('person', mc.id, mc.member_label)}
                  className="rounded-2xl border border-[#e5ded6] bg-white p-3.5 text-left hover:border-[#281c1d]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-semibold text-[#2b1e20]">{mc.name}</span>
                    <span className="rounded-full bg-[#efeae4] px-2 py-0.5 text-[11px] text-[#6c625f]">
                      {mc.member_label}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2 text-[12px]">
                    <div>
                      <p className="text-[#8b817c]">Uang di Rekening</p>
                      <p className="font-semibold tabular-nums text-[#2b1e20]">
                        {idr(mc.total_liquid_assets)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#8b817c]">Jatah Pribadi</p>
                      <p className="font-semibold tabular-nums text-[#2b1e20]">
                        {idr(mc.total_expense_budget)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-[#ede7e0] pt-2 text-[12px]">
                    <span className="text-[#6c625f]">Uang Bebas</span>
                    <span className="flex items-center gap-1.5 font-semibold tabular-nums">
                      <span className={mc.safe_to_spend < 0 ? 'text-red-700' : 'text-[#3f8f5f]'}>
                        {mc.safe_to_spend < 0
                          ? `Kurang ${idr(Math.abs(mc.safe_to_spend))}`
                          : idr(mc.safe_to_spend)}
                      </span>
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Rincian Rumus & Total Harta Bersih */}
          {!isPreRecording && formula && (
            <div className="space-y-2 rounded-2xl border border-[#e5ded6] bg-white p-4">
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-[#6c625f]" />
                <h3 className="text-[13.5px] font-semibold text-[#2b1e20]">
                  Rincian Hitungan &amp; Harta Bersih
                </h3>
              </div>

              <div className="space-y-1.5 text-[12.5px]">
                <div className="flex justify-between">
                  <span className="text-[#6c625f]">Uang di Kas &amp; Bank</span>
                  <span className="font-medium tabular-nums text-[#2b1e20]">{idr(formula.kas_dan_bank)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6c625f]">Tabungan &amp; Kantong</span>
                  <span className="font-medium tabular-nums text-[#2b1e20]">
                    {idr(formula.tabungan_non_belanja ?? formula.tabungan ?? 0)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6c625f]">Tagihan Belum Dibayar</span>
                  <span className="font-medium tabular-nums text-[#2b1e20]">−{idr(formula.tagihan_belum_dibayar)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6c625f]">Utang Kartu Kredit</span>
                  <span className="font-medium tabular-nums text-[#2b1e20]">−{idr(formula.utang_cc_belum_dilunasi)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6c625f]">Sisa Jatah Belanja</span>
                  <span className="font-medium tabular-nums text-[#2b1e20]">−{idr(formula.sisa_anggaran)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6c625f]">Sisa Jatah Kantong</span>
                  <span className="font-medium tabular-nums text-[#2b1e20]">−{idr(formula.dana_kantong)}</span>
                </div>
                <div className="flex justify-between border-t border-[#ede7e0] pt-1.5 font-semibold">
                  <span>{scopeMode === 'person' ? 'Uang Bebas (sebelum pos Bersama)' : 'Uang Bebas'}</span>
                  <span className={formula.dana_aman < 0 ? 'text-red-700' : 'text-[#3f8f5f]'}>
                    {formula.dana_aman < 0
                      ? `Kurang ${idr(Math.abs(formula.dana_aman))}`
                      : idr(formula.dana_aman)}
                  </span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span>{scopeMode === 'person' ? 'Sisa setelah gajian (sebelum pos Bersama)' : 'Sisa setelah gajian'}</span>
                  <span className={formula.proyeksi_sisa < 0 ? 'text-red-700' : 'text-[#3f8f5f]'}>
                    {formula.proyeksi_sisa < 0
                      ? `Kurang ${idr(Math.abs(formula.proyeksi_sisa))}`
                      : idr(formula.proyeksi_sisa)}
                  </span>
                </div>
                {scopeMode === 'person' && (
                  <div className="flex justify-between text-[#6c625f]">
                    <span>Referensi Pos Bersama</span>
                    <span className="font-medium tabular-nums">{idr(formula.total_pos_bersama)}</span>
                  </div>
                )}
                <div className="mt-2 flex justify-between border-t border-[#ede7e0] pt-2">
                  <span className="text-[#6c625f]">Total Harta Bersih (Harta − Hutang)</span>
                  <span className="font-semibold tabular-nums text-[#2b1e20]">
                    {idr(summary?.net_worth ?? formula.kekayaan_bersih)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Proyeksi Anggaran & Mutasi Periode */}
          {!isPreRecording && (dashboard?.coas?.length ?? 0) > 0 && (() => {
            const budgetRows = (dashboard?.coas ?? [])
              .filter(
                (c) =>
                  c.type === 'EXPENSE' &&
                  !c.parent_id &&
                  ((c.effective_budget ?? 0) > 0 ||
                    (c.actual_spent ?? 0) > 0 ||
                    (c.adjustment_amount ?? 0) !== 0) &&
                  (scopeMode === 'family' ||
                    (c.fund_holder_user_id === scopeUserId && !c.is_family_budget)),
              )
              .map((c) => {
                const eff = c.effective_budget ?? c.monthly_budget ?? 0;
                const spent = c.actual_spent ?? 0;
                const adj = c.adjustment_amount ?? 0;
                const remaining = eff - spent;
                const hasActivity = spent > 0 || adj !== 0;
                return {
                  ...c,
                  eff,
                  spent,
                  adj,
                  remaining,
                  hasActivity,
                  holder: c.is_family_budget ? 'Bersama' : (c.fund_holder_label ?? 'Keluarga'),
                };
              })
              .sort(
                (a, b) =>
                  Number(b.hasActivity) - Number(a.hasActivity) || b.eff - a.eff,
              );

            if (budgetRows.length === 0) return null;

            return (
              <div className="space-y-2.5 rounded-2xl border border-[#e5ded6] bg-white p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FolderKanban className="h-4 w-4 text-[#6c625f]" />
                    <h3 className="text-[13.5px] font-semibold text-[#2b1e20]">
                      Proyeksi Anggaran &amp; Mutasi Periode
                    </h3>
                  </div>
                  <span className="text-[11px] text-[#8b817c]">
                    {budgetRows.filter((b) => b.hasActivity).length} aktif
                  </span>
                </div>
                {dashboard?.salary?.status === 'PROJECTED' && (
                  <p className="text-[11.5px] text-[#6c625f]">
                    Gaji periode ini belum masuk. Mutasi &amp; penyesuaian di bawah sudah memotong proyeksi sisa anggaran.
                  </p>
                )}
                <div className="space-y-2">
                  {budgetRows.map((b) => (
                    <div
                      key={b.id}
                      className={`rounded-xl border px-3 py-2 text-[12px] ${
                        b.hasActivity
                          ? 'border-[#e4c8b8] bg-[#fdf9f6]'
                          : 'border-[#efe9e2] bg-[#faf8f5]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-[#2b1e20]">{b.name}</span>
                            <span className="rounded-full bg-[#efeae4] px-1.5 py-0.5 text-[10px] text-[#6c625f]">
                              {b.holder}
                            </span>
                          </div>
                          {b.hasActivity && (
                            <p className="mt-0.5 text-[11px] text-[#8b4a2b]">
                              {[
                                b.spent > 0 ? `Terpakai ${idr(b.spent)}` : null,
                                b.adj !== 0
                                  ? `Penyesuaian ${b.adj < 0 ? '−' : '+'}${idr(Math.abs(b.adj))}`
                                  : null,
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                              {(b.adjustment_reasons?.length ?? 0) > 0
                                ? ` (${b.adjustment_reasons!.join('; ')})`
                                : ''}
                            </p>
                          )}
                        </div>
                        <div className="shrink-0 text-right tabular-nums">
                          <p
                            className={`font-semibold ${
                              b.remaining < 0
                                ? 'text-red-700'
                                : b.hasActivity
                                  ? 'text-[#9a3412]'
                                  : 'text-[#2b1e20]'
                            }`}
                          >
                            {b.hasActivity ? `Sisa ${idr(b.remaining)}` : idr(b.eff)}
                          </p>
                          {b.hasActivity && (
                            <p className="text-[10.5px] text-[#8b817c]">
                              dari {idr(b.eff)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Kartu Kredit (Uang Panas) */}
          {hotMoney && (
            <div className="rounded-2xl border border-[#e5ded6] bg-white p-4">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-amber-600" />
                <h3 className="text-[13.5px] font-semibold text-[#2b1e20]">Kartu Kredit (Uang Panas)</h3>
              </div>
              <p className="mt-1 text-[11.5px] text-[#6c625f]">
                Utang terpakai mengurangi Uang Bebas &amp; Harta Bersih. Limit tersedia bukan uang milik sendiri.
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-2 text-[12px]">
                <div>
                  <p className="text-[#8b817c]">Terpakai</p>
                  <p className="font-semibold tabular-nums text-rose-700">{idr(hotMoney.used_balance)}</p>
                </div>
                <div>
                  <p className="text-[#8b817c]">Limit Tersedia</p>
                  <p className="font-semibold tabular-nums text-[#2b1e20]">{idr(hotMoney.available_limit)}</p>
                </div>
                <div>
                  <p className="text-[#8b817c]">Jatuh Tempo</p>
                  <p className="font-semibold text-[#2b1e20]">{formatDateShort(hotMoney.next_due_date)}</p>
                </div>
              </div>
            </div>
          )}

          {/* Pengaturan & Alat Bantu */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenOpeningBalance();
              }}
              className="rounded-2xl border border-[#e5ded6] bg-white px-3.5 py-2.5 text-left text-[12.5px] font-medium text-[#2b1e20] hover:bg-[#faf8f5]"
            >
              Saldo Awal Rekening
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCategories();
              }}
              className="flex items-center gap-1.5 rounded-2xl border border-[#e5ded6] bg-white px-3.5 py-2.5 text-left text-[12.5px] font-medium text-[#2b1e20] hover:bg-[#faf8f5]"
            >
              <FolderKanban className="h-3.5 w-3.5 text-[#6c625f]" />
              Atur Jatah &amp; Kategori
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSalaryTimeline();
              }}
              className="rounded-2xl border border-[#e5ded6] bg-white px-3.5 py-2.5 text-left text-[12.5px] font-medium text-[#2b1e20] hover:bg-[#faf8f5]"
            >
              Jadwal &amp; Riwayat Gaji
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDebtCc();
              }}
              className="flex items-center gap-1.5 rounded-2xl border border-[#e5ded6] bg-white px-3.5 py-2.5 text-left text-[12.5px] font-medium text-[#2b1e20] hover:bg-[#faf8f5]"
            >
              <CreditCard className="h-3.5 w-3.5 text-[#6c625f]" />
              Tabungan &amp; Kartu Kredit
            </button>
          </div>

          {/* Riwayat Catatan Siklus */}
          <div className="rounded-2xl border border-[#e5ded6] bg-white p-4">
            <h3 className="text-[13.5px] font-semibold text-[#2b1e20]">Riwayat Catatan</h3>
            {reverseErr && (
              <div className="mt-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
                {reverseErr}
              </div>
            )}
            {(dashboard?.recent_transactions?.length ?? 0) === 0 ? (
              <p className="mt-2 text-[12px] text-[#8b817c]">Belum ada catatan di siklus ini.</p>
            ) : (
              <ul className="mt-2 divide-y divide-[#ede7e0]">
                {(dashboard?.recent_transactions ?? []).slice(0, 10).map((tx) => {
                  const canReverse =
                    tx.reference_type !== 'OPENING_BALANCE' && tx.reference_type !== 'REVERSAL';
                  const isConfirming = confirmReverseId === tx.id;
                  return (
                    <li key={tx.id} className="space-y-2 py-2.5 text-[12px]">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[#2b1e20]">{tx.description}</p>
                          <p className="text-[11px] text-[#8b817c]">
                            {formatDateShort(tx.date)} · {tx.category_name}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="font-semibold tabular-nums text-[#2b1e20]">
                            {idr(tx.amount)}
                          </span>
                          {canReverse && !isConfirming && (
                            <button
                              type="button"
                              onClick={() => {
                                setReverseErr(null);
                                setConfirmReverseId(tx.id);
                              }}
                              className="rounded-lg border border-[#e3dcd5] px-2.5 py-1 text-[11px] font-medium text-[#6c625f] hover:border-red-300 hover:text-red-700"
                            >
                              Batalkan
                            </button>
                          )}
                        </div>
                      </div>

                      {isConfirming && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-2.5 text-[11.5px] text-amber-950">
                          <p>
                            Yakin ingin membatalkan catatan ini? Saldo dan jatah akan kembali seperti semula.
                          </p>
                          <div className="mt-2 flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setConfirmReverseId(null)}
                              className="rounded-lg px-2.5 py-1 text-[11px] font-medium text-[#6c625f] hover:bg-white"
                            >
                              Tidak
                            </button>
                            <button
                              type="button"
                              disabled={reversingId === tx.id}
                              onClick={async () => {
                                if (reversingId) return;
                                setReversingId(tx.id);
                                setReverseErr(null);
                                const res = await moneyApi.reverseTransaction(tx.id);
                                setReversingId(null);
                                if (res.error) {
                                  setReverseErr(res.error);
                                  return;
                                }
                                setConfirmReverseId(null);
                                onChanged();
                              }}
                              className="rounded-lg bg-red-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                            >
                              {reversingId === tx.id ? 'Membatalkan...' : 'Ya, Batalkan'}
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
