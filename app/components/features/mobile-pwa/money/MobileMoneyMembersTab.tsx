import { useState } from 'react';
import { EyeOff, X } from 'lucide-react';
import type { TvActorSummary, TvBillItem, TvHiddenSummary } from './tv-health-types';
import { formatIdr, formatSignedIdr, isBillPaid } from './format';

interface MobileMoneyMembersTabProps {
  familyCode: string;
  totalIncomeFallback: number;
  actors: TvActorSummary[];
  bills: TvBillItem[];
  hiddenSummary?: TvHiddenSummary;
  hideAmounts: boolean;
}

export function MobileMoneyMembersTab({
  familyCode,
  totalIncomeFallback,
  actors,
  bills,
  hiddenSummary,
  hideAmounts,
}: MobileMoneyMembersTabProps) {
  const [selected, setSelected] = useState<TvActorSummary | null>(null);

  const selectedBills = selected
    ? bills.filter((b) =>
        selected.id === 'FAMILY'
          ? !b.holder_user_id
          : b.holder_user_id === selected.id || b.executor_user_id === selected.id,
      )
    : [];

  return (
    <div className="flex flex-col gap-3">
      <section className="rounded-[20px] border border-[#e5ece8] bg-[#ffffff] p-4 shadow-sm">
        <h2 className="text-[16px] font-bold text-[#111827]">
          Anggota Keluarga &amp; Tanggung Jawab
        </h2>
        <p className="mt-0.5 text-[11.5px] text-[#78716c]">
          Seluruh gaji &amp; pemasukan masuk ke Kas Keluarga ({familyCode}) dahulu, lalu
          didistribusikan ke penanggung jawab.
        </p>
      </section>

      <div className="flex flex-col gap-2.5">
        {actors.map((actor) => {
          const isFamily = actor.id === 'FAMILY';
          const resp = actor.managed_total_responsibility ?? actor.total_budget;
          const realized = actor.managed_total_realized ?? actor.total_spending;
          const realizedOver = realized > resp && resp > 0;
          const incomeVal =
            (actor.total_income ?? 0) > 0 ? actor.total_income! : totalIncomeFallback;
          const unallocVal =
            (actor.total_income ?? 0) > 0
              ? (actor.unallocated_balance ?? incomeVal - resp)
              : incomeVal - resp;

          return (
            <button
              key={actor.id}
              type="button"
              onClick={() => setSelected(actor)}
              className={`rounded-[20px] p-4 text-left shadow-sm active:scale-[0.99] ${
                isFamily
                  ? 'border-[1.5px] border-[#065f46]/70 bg-[#ffffff]'
                  : 'border border-[#e5ece8] bg-[#ffffff]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[15.5px] font-bold text-[#111827]">
                  {isFamily ? 'Kas & Dana Keluarga' : actor.name}
                </span>
                <span className="rounded-full bg-[#e8f2ec] px-2.5 py-0.5 text-[10.5px] font-bold text-[#57534e]">
                  {isFamily ? 'Sumber Utama' : actor.member_label}
                </span>
              </div>

              {isFamily ? (
                <>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <Metric label="Dana Masuk" value={formatIdr(incomeVal, hideAmounts)} cls="text-[#15803d]" />
                    <Metric label="Dialokasikan" value={formatIdr(resp, hideAmounts)} cls="text-[#065f46]" />
                    <Metric
                      label={unallocVal < 0 ? 'Kurang Alokasi' : 'Belum Dialokasikan'}
                      value={formatSignedIdr(unallocVal, hideAmounts)}
                      cls={unallocVal < 0 ? 'text-[#b91c1c]' : 'text-[#15803d]'}
                    />
                    <Metric
                      label="Total Realisasi"
                      value={formatIdr(realized, hideAmounts)}
                      cls={realizedOver ? 'text-[#b91c1c]' : 'text-[#15803d]'}
                    />
                  </div>
                  <p className="mt-2.5 text-[11px] text-[#57534e]">
                    Saldo Kas Riil: {formatIdr(actor.wallet_balance, hideAmounts)} · Ketuk untuk rincian →
                  </p>
                  {(actor.hidden_bills_count ?? 0) > 0 && (
                    <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#f3f4f6] px-2.5 py-0.5 text-[10.5px] font-medium tabular-nums text-[#6b7280]">
                      <EyeOff className="h-3 w-3" />
                      Tersembunyi: {formatIdr(actor.hidden_bills_total ?? 0, hideAmounts)} ({actor.hidden_bills_count} item)
                    </p>
                  )}
                </>
              ) : (
                <>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <Metric label="Total Dikelola" value={formatIdr(resp, hideAmounts)} cls="text-[#065f46]" />
                    <Metric
                      label="Total Realisasi"
                      value={formatIdr(realized, hideAmounts)}
                      cls={realizedOver ? 'text-[#b91c1c]' : 'text-[#15803d]'}
                    />
                    <Metric label="Anggaran & Tab." value={formatIdr(actor.total_budget, hideAmounts)} />
                    <Metric
                      label="Cicilan / Tagihan"
                      value={formatIdr(actor.managed_bills_total ?? 0, hideAmounts)}
                    />
                  </div>
                  <p className="mt-2.5 text-[11px] text-[#78716c]">
                    Saldo di Tangan: {formatIdr(actor.wallet_balance, hideAmounts)} ·{' '}
                    {resp - realized < 0
                      ? `Melebihi ${formatIdr(-(resp - realized), hideAmounts)}`
                      : `Sisa jatah ${formatIdr(resp - realized, hideAmounts)}`}{' '}
                    · Ketuk untuk rincian →
                  </p>
                  {(actor.hidden_bills_count ?? 0) > 0 && (
                    <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#f3f4f6] px-2.5 py-0.5 text-[10.5px] font-medium tabular-nums text-[#6b7280]">
                      <EyeOff className="h-3 w-3" />
                      Tersembunyi: {formatIdr(actor.hidden_bills_total ?? 0, hideAmounts)} ({actor.hidden_bills_count} item)
                    </p>
                  )}
                </>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Sheet Rincian Anggota */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 pb-5 sm:items-center"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[82vh] w-full max-w-md overflow-y-auto rounded-[24px] border border-[#e5ece8] bg-[#f4f7f5] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-[16.5px] font-bold text-[#111827]">
                  {selected.id === 'FAMILY' ? 'Kas & Dana Keluarga' : selected.name}
                </h3>
                <p className="mt-0.5 text-[11.5px] text-[#78716c]">
                  {selected.id === 'FAMILY'
                    ? 'Seluruh pemasukan masuk ke sini dahulu sebelum dialokasikan.'
                    : `${selected.member_label} · Dana bersumber dari Kas Keluarga`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e5ece8] bg-white text-[#57534e]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h4 className="mt-4 text-[12px] font-bold text-[#57534e]">
              Daftar Anggaran Dikelola ({selected.managed_categories.length})
            </h4>
            <div className="mt-2 flex flex-col gap-1.5">
              {selected.managed_categories.length === 0 ? (
                <p className="text-[12px] text-[#78716c]">
                  Belum ada pos anggaran yang dipetakan.
                </p>
              ) : (
                selected.managed_categories.map((cat) => {
                  const rem = Math.max(0, cat.budget - cat.spent);
                  return (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#e5ece8] bg-white px-3 py-2"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[12.5px] font-semibold text-[#111827]">
                          {cat.name}
                        </div>
                        <span className="inline-block rounded-full bg-[#e8f2ec] px-2 py-0.5 text-[9.5px] font-bold text-[#57534e]">
                          {cat.scope_label || (cat.is_family_budget ? 'Keluarga' : 'Pribadi')}
                        </span>
                      </div>
                      <div className="text-right text-[11px] tabular-nums">
                        <div className="font-bold text-[#111827]">
                          {formatIdr(cat.budget, hideAmounts)}
                        </div>
                        <div className="text-[#57534e]">
                          Sisa {formatIdr(rem, hideAmounts)}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {selectedBills.length > 0 && (
              <>
                <h4 className="mt-4 text-[12px] font-bold text-[#57534e]">
                  Tagihan &amp; Cicilan ({selectedBills.length})
                </h4>
                <div className="mt-2 flex flex-col gap-1.5">
                  {selectedBills.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#e5ece8] bg-white px-3 py-2"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[12.5px] font-semibold text-[#111827]">
                          {b.title}
                        </div>
                        {selected.id !== 'FAMILY' && !b.holder_user_id && b.executor_user_id === selected.id && (
                          <div className="text-[10px] font-medium text-[#065f46]">
                            Pelaksana · Tagihan Keluarga
                          </div>
                        )}
                      </div>
                      <div className="text-right text-[11px] tabular-nums">
                        <div className="font-bold text-[#111827]">
                          {formatIdr(b.amount, hideAmounts)}
                        </div>
                        <div className={isBillPaid(b) ? 'text-[#15803d]' : 'text-[#78716c]'}>
                          {isBillPaid(b) ? 'Selesai' : 'Belum'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Muted Gray Hidden Debts inside Detail Sheet */}
            {(() => {
              const hiddenForActor = (hiddenSummary?.items ?? []).filter((it) =>
                selected.id === 'FAMILY'
                  ? true
                  : it.holder_user_id === selected.id || it.executor_user_id === selected.id,
              );
              if (hiddenForActor.length === 0) return null;
              const hiddenSum = hiddenForActor.reduce((s, it) => s + it.amount, 0);
              return (
                <div className="mt-4 rounded-2xl border border-[#e5e7eb] bg-[#f3f4f6] p-3 text-[#6b7280]">
                  <div className="flex items-center justify-between text-[11.5px] font-bold text-[#4b5563]">
                    <span className="inline-flex items-center gap-1">
                      <EyeOff className="h-3.5 w-3.5 text-[#9ca3af]" />
                      Disembunyikan ({hiddenForActor.length} item)
                    </span>
                    <span className="tabular-nums">{formatIdr(hiddenSum, hideAmounts)}</span>
                  </div>
                  <div className="mt-2 flex flex-col gap-1">
                    {hiddenForActor.map((it) => (
                      <div key={it.id} className="flex justify-between text-[11px] text-[#6b7280]">
                        <span className="truncate">{it.title}</span>
                        <span className="shrink-0 tabular-nums">{formatIdr(it.amount, hideAmounts)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}

function Metric({
  label,
  value,
  cls = 'text-[#111827]',
}: {
  label: string;
  value: string;
  cls?: string;
}) {
  return (
    <div>
      <div className="text-[10.5px] text-[#78716c]">{label}</div>
      <div className={`text-[13.5px] font-extrabold tabular-nums ${cls}`}>{value}</div>
    </div>
  );
}
