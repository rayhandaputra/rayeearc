import { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  GraduationCap,
  Send,
  Wifi,
  Zap,
} from 'lucide-react';
import { formatIdr } from '../format';
import type { TvBillItem } from '../tv-health-types';
import type { ActorClaimItem, ActorClaimsPayload } from './catatu-api';

interface CatatuPengingatTabProps {
  bills: TvBillItem[];
  claimsData: ActorClaimsPayload | null;
  hideAmounts: boolean;
  isHusband: boolean;
  onPayBill: (bill: TvBillItem) => void;
  onNotifyClaim: (claim: ActorClaimItem) => Promise<void>;
  onSettleClaim: (claim: ActorClaimItem) => Promise<void>;
  onNetOffClaims: (claimIds: string[]) => Promise<void>;
}

const WEEK_DAYS = [
  { day: 'Kam', num: 26, dot: '' },
  { day: 'Jum', num: 27, dot: 'bg-[#1E6B43]' },
  { day: 'Sab', num: 28, dot: '', active: true },
  { day: 'Min', num: 29, dot: 'bg-[#A63D17]', highlight: true },
  { day: 'Sen', num: 30, dot: '' },
  { day: 'Sel', num: 31, dot: '' },
  { day: 'Rab', num: 1, dot: 'bg-[#A63D17]' },
];

export function CatatuPengingatTab({
  bills,
  claimsData,
  hideAmounts,
  isHusband,
  onPayBill,
  onNotifyClaim,
  onSettleClaim,
  onNetOffClaims,
}: CatatuPengingatTabProps) {
  const [subTab, setSubTab] = useState<'rutin' | 'hutang'>('rutin');
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const visibleBills = useMemo(() => {
    const base =
      subTab === 'hutang'
        ? bills.filter((b) => b.bill_type === 'INSTALLMENT' || b.bill_type === 'ARREARS')
        : bills.filter((b) => b.bill_type === 'REGULAR');
    if (selectedDay === null) return base;
    return base.filter((b) => Number(b.due_date?.slice(8, 10)) === selectedDay);
  }, [bills, subTab, selectedDay]);

  const isPaid = (b: TvBillItem) => b.status === 'paid' || b.is_paid === true;
  const urgentBills = visibleBills.filter((b) => !isPaid(b)).slice(0, 1);
  const upcomingBills = visibleBills.filter((b) => !isPaid(b)).slice(1);
  const paidBills = visibleBills.filter((b) => isPaid(b));

  const claims = claimsData?.claims ?? [];
  const activeClaims = claims.filter((c) => c.status !== 'SETTLED');
  const claimSummary = claimsData?.summary;

  return (
    <div className="flex flex-col gap-3.5 pb-2">
      {/* Strip Kalender Mingguan */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[14px] font-bold text-[#2B1E20]">
            <Calendar className="h-4 w-4 text-[#A63D17]" />
            <span>Desember 2026</span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedDay(null)}
            className="rounded-full border border-[#E8DFD5] bg-white px-3 py-1 text-[11.5px] font-medium text-[#2B1E20]"
          >
            {selectedDay ? `Tanggal ${selectedDay}` : 'Semua tanggal ⌄'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-1">
          <ChevronLeft className="h-4 w-4 shrink-0 text-[#8B817C]" />
          <div className="grid flex-1 grid-cols-7 gap-1 text-center">
            {WEEK_DAYS.map((d) => {
              const isSel = selectedDay === d.num || (selectedDay === null && d.active);
              return (
                <button
                  key={`${d.day}-${d.num}`}
                  type="button"
                  onClick={() => setSelectedDay((p) => (p === d.num ? null : d.num))}
                  className={`flex flex-col items-center rounded-2xl py-2 text-[11px] transition ${
                    isSel
                      ? 'bg-[#A63D17] font-bold text-white shadow-sm'
                      : d.highlight
                        ? 'bg-[#FEF3C7] font-semibold text-[#92400E]'
                        : 'text-[#6C625F]'
                  }`}
                >
                  <span>{d.day}</span>
                  <span className="mt-0.5 text-[13px] font-bold">{d.num}</span>
                  <span
                    className={`mt-1 h-1.5 w-1.5 rounded-full ${
                      d.dot ? (isSel ? 'bg-white' : d.dot) : 'bg-transparent'
                    }`}
                  />
                </button>
              );
            })}
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-[#8B817C]" />
        </div>
      </section>

      {/* Segmented: Tagihan Rutin | Hutang */}
      <div className="grid grid-cols-2 rounded-full border border-[#E8DFD5] bg-[#F5EFE8] p-1 text-[12.5px]">
        <button
          type="button"
          onClick={() => setSubTab('rutin')}
          className={`rounded-full py-1.5 font-semibold transition ${
            subTab === 'rutin' ? 'bg-white text-[#2B1E20] shadow-sm' : 'text-[#6C625F]'
          }`}
        >
          Tagihan Rutin
        </button>
        <button
          type="button"
          onClick={() => setSubTab('hutang')}
          className={`rounded-full py-1.5 font-semibold transition ${
            subTab === 'hutang' ? 'bg-white text-[#2B1E20] shadow-sm' : 'text-[#6C625F]'
          }`}
        >
          Hutang
        </button>
      </div>

      {/* Cross-Actor Claims Panel (di subTab Hutang) */}
      {subTab === 'hutang' && activeClaims.length > 0 && (
        <section className="space-y-2 rounded-[20px] border border-[#E8DFD5] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[13px] font-bold text-[#2B1E20]">
                Klaim Lintas Aktor &amp; CC Keluarga
              </h3>
              {claimSummary && (
                <p className="text-[11px] text-[#6C625F]">
                  Istri ke Keluarga: {formatIdr(claimSummary.istri_owes_family, hideAmounts)} · Suami ke Istri:{' '}
                  {formatIdr(claimSummary.suami_owes_istri, hideAmounts)}
                </p>
              )}
            </div>
            {isHusband && activeClaims.length >= 2 && (
              <button
                type="button"
                disabled={busyId === 'net-off'}
                onClick={async () => {
                  setBusyId('net-off');
                  try {
                    await onNetOffClaims(activeClaims.map((c) => c.id));
                  } finally {
                    setBusyId(null);
                  }
                }}
                className="rounded-full bg-[#2B1E20] px-3 py-1 text-[11px] font-semibold text-white"
              >
                Net-Off
              </button>
            )}
          </div>

          <div className="space-y-2">
            {activeClaims.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-[#F2EAE2] bg-[#FAF6F0] px-3 py-2.5 text-[12px]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-[#2B1E20]">{c.title}</p>
                    <p className="text-[11px] text-[#6C625F]">
                      {c.debtor_label} → {c.creditor_label}
                      {c.status === 'DRAFT' ? ' · Draft (belum dikirim ke Istri)' : ''}
                    </p>
                  </div>
                  <span className="font-mono font-bold tabular-nums text-[#A63D17]">
                    {formatIdr(c.amount, hideAmounts)}
                  </span>
                </div>
                {isHusband && (
                  <div className="mt-2 flex gap-2">
                    {c.status === 'DRAFT' && (
                      <button
                        type="button"
                        disabled={busyId === c.id}
                        onClick={async () => {
                          setBusyId(c.id);
                          try {
                            await onNotifyClaim(c);
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-semibold text-[#92400E]"
                      >
                        <Send className="h-3 w-3" /> Kirim Reminder ke Istri
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={async () => {
                        setBusyId(c.id);
                        try {
                          await onSettleClaim(c);
                        } finally {
                          setBusyId(null);
                        }
                      }}
                      className="rounded-full bg-[#DDF3E4] px-2.5 py-1 text-[11px] font-semibold text-[#1E6B43]"
                    >
                      Tandai Beres
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Segera Jatuh Tempo */}
      {urgentBills.length > 0 && (
        <section className="space-y-2">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-semibold text-[#2B1E20]">Segera Jatuh Tempo</span>
            <span className="font-semibold text-[#A63D17]">
              {urgentBills.length} Tagihan
            </span>
          </div>
          {urgentBills.map((b) => (
            <div
              key={b.id}
              className="rounded-[20px] border border-[#E8DFD5] bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FEF3C7] text-[#A16207]">
                    <GraduationCap className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[14.5px] font-bold text-[#2B1E20]">{b.title}</p>
                    <p className="text-[11.5px] text-[#6C625F]">
                      {b.holder_label} · {b.period_key}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E]">
                  {b.due_date}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="font-mono text-[20px] font-bold tabular-nums text-[#2B1E20]">
                  {formatIdr(b.amount, hideAmounts)}
                </span>
                <button
                  type="button"
                  onClick={() => onPayBill(b)}
                  className="rounded-full bg-[#A63D17] px-4 py-2 text-[12px] font-semibold text-white shadow-sm"
                >
                  Catat Bayar
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Jadwal Berikutnya */}
      {upcomingBills.length > 0 && (
        <section className="space-y-2">
          <p className="text-[12px] font-semibold text-[#6C625F]">Jadwal Berikutnya</p>
          {upcomingBills.map((b, i) => {
            const Icon = i % 2 === 0 ? Droplets : Wifi;
            const iconBg =
              i % 2 === 0 ? 'bg-[#FBEAE3] text-[#A63D17]' : 'bg-[#EDE9FE] text-[#6D28D9]';
            return (
              <div
                key={b.id}
                className="flex items-center justify-between gap-3 rounded-[20px] border border-[#E8DFD5] bg-white p-3.5 shadow-sm"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconBg}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-bold text-[#2B1E20]">{b.title}</p>
                    <p className="text-[11.5px] text-[#6C625F]">
                      {b.due_date} · {b.holder_label}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono text-[13px] font-bold tabular-nums text-[#2B1E20]">
                    {formatIdr(b.amount, hideAmounts)}
                  </p>
                  <button
                    type="button"
                    onClick={() => onPayBill(b)}
                    className="mt-0.5 text-[11px] font-semibold text-[#A63D17]"
                  >
                    Tandai lunas
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Sudah Lunas Periode Ini */}
      {paidBills.length > 0 && (
        <section className="space-y-2">
          <p className="text-[12px] font-semibold text-[#6C625F]">Sudah Lunas Periode Ini</p>
          {paidBills.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between gap-3 rounded-[20px] border border-[#E8DFD5] bg-white p-3.5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DDF3E4] text-[#1E6B43]">
                  <Zap className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[14px] font-bold text-[#2B1E20]">{b.title}</p>
                  <p className="text-[11.5px] text-[#6C625F]">Lunas · {b.due_date}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-mono text-[12.5px] font-semibold tabular-nums text-[#2B1E20]">
                  {formatIdr(b.original_amount ?? b.amount, hideAmounts)}
                </p>
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#DDF3E4] px-2 py-0.5 text-[10.5px] font-semibold text-[#1E6B43]">
                  <Check className="h-3 w-3" /> Lunas
                </span>
              </div>
            </div>
          ))}
        </section>
      )}

      {visibleBills.length === 0 && activeClaims.length === 0 && (
        <div className="rounded-[20px] border border-[#E8DFD5] bg-white p-6 text-center text-[12.5px] text-[#6C625F]">
          Tidak ada tagihan atau pengingat di pilihan ini.
        </div>
      )}
    </div>
  );
}
