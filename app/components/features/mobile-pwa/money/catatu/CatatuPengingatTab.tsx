import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlarmClock,
  BellRing,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  GraduationCap,
  Pencil,
  Plus,
  Send,
  Trash2,
  VolumeX,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import type { CoaOption } from '~/components/features/glow/types';
import { moneyApi } from '~/modules/glow/api';
import { formatIdr } from '../format';
import type { TvBillItem } from '../tv-health-types';
import {
  catatuApi,
  type ActorClaimItem,
  type ActorClaimsPayload,
  type CustomReminderItem,
} from './catatu-api';

interface CatatuPengingatTabProps {
  bills: TvBillItem[];
  claimsData: ActorClaimsPayload | null;
  expenseCoas: CoaOption[];
  hideAmounts: boolean;
  isHusband: boolean;
  periodYear: number;
  periodMonth: number;
  onPayBill: (bill: TvBillItem) => void;
  onNotifyClaim: (claim: ActorClaimItem) => Promise<void>;
  onSettleClaim: (claim: ActorClaimItem) => Promise<void>;
  onNetOffClaims: (claimIds: string[]) => Promise<void>;
  onChanged: () => Promise<void>;
}

const DAY_SHORT_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTH_FULL_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function playAlarmBeep() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch {
    // Abaikan jika autoplay diblokir browser
  }
}

export function CatatuPengingatTab({
  bills,
  claimsData,
  expenseCoas,
  hideAmounts,
  isHusband,
  periodYear,
  periodMonth,
  onPayBill,
  onNotifyClaim,
  onSettleClaim,
  onNetOffClaims,
  onChanged,
}: CatatuPengingatTabProps) {
  const [subTab, setSubTab] = useState<'rutin' | 'hutang' | 'custom'>('rutin');
  const [showPaidHistory, setShowPaidHistory] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedIsoDate, setSelectedIsoDate] = useState<string | null>(null);
  const [monthModalOpen, setMonthModalOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Add / Edit Tagihan Rutin atau Hutang Modal
  const [debtModalOpen, setDebtModalOpen] = useState(false);
  const [billKind, setBillKind] = useState<'RECURRING_BILL' | 'ARREARS'>('ARREARS');
  const [editingBill, setEditingBill] = useState<TvBillItem | null>(null);
  const [debtTitle, setDebtTitle] = useState('');
  const [debtAmount, setDebtAmount] = useState('');
  const [debtDueDate, setDebtDueDate] = useState(() => toIsoDate(new Date()));
  const [debtCoaId, setDebtCoaId] = useState('');
  const [debtIsRecurring, setDebtIsRecurring] = useState(true);
  const [savingDebt, setSavingDebt] = useState(false);
  const [debtError, setDebtError] = useState<string | null>(null);

  // Custom Reminders + Alarm
  const [reminders, setReminders] = useState<CustomReminderItem[]>([]);
  const [remTitle, setRemTitle] = useState('');
  const [remAt, setRemAt] = useState(() => {
    const d = new Date(Date.now() + 3600_000);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  });
  const [remAlarm, setRemAlarm] = useState(true);
  const [remPush, setRemPush] = useState(true);
  const [ringingReminder, setRingingReminder] = useState<CustomReminderItem | null>(null);
  const [triggeredIds, setTriggeredIds] = useState<Record<string, boolean>>({});

  const loadReminders = async () => {
    const res = await catatuApi.listReminders();
    if (res.data) setReminders(res.data);
  };

  useEffect(() => {
    void loadReminders();
  }, []);

  // Alarm & Push Notification Poller
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      for (const r of reminders) {
        if (r.is_done || triggeredIds[r.id]) continue;
        const ts = new Date(r.remind_at).getTime();
        if (!Number.isNaN(ts) && ts <= now && now - ts < 10 * 60 * 1000) {
          setTriggeredIds((p) => ({ ...p, [r.id]: true }));
          if (r.enable_alarm) {
            setRingingReminder(r);
            playAlarmBeep();
            if (typeof navigator !== 'undefined' && navigator.vibrate) {
              navigator.vibrate([300, 150, 300, 150, 300]);
            }
          }
          if (r.enable_push && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            new Notification(`Pengingat Nurafin: ${r.title}`, {
              body: `Jadwal ${new Date(r.remind_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`,
            });
          }
        }
      }
    }, 10_000);
    return () => clearInterval(timer);
  }, [reminders, triggeredIds]);

  useEffect(() => {
    if (!ringingReminder) return;
    const loop = setInterval(() => playAlarmBeep(), 2200);
    return () => clearInterval(loop);
  }, [ringingReminder]);

  const billDatesSet = useMemo(() => {
    const s = new Set<string>();
    for (const b of bills) {
      if (b.due_date) s.add(b.due_date);
    }
    for (const r of reminders) {
      if (!r.is_done && r.remind_at) s.add(r.remind_at.slice(0, 10));
    }
    return s;
  }, [bills, reminders]);

  const todayIso = toIsoDate(new Date());

  const weekDays = useMemo(() => {
    const base = new Date();
    base.setDate(base.getDate() + weekOffset * 7 - 2);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const iso = toIsoDate(d);
      return {
        iso,
        day: DAY_SHORT_ID[d.getDay()] ?? '',
        num: d.getDate(),
        hasDot: billDatesSet.has(iso),
        isToday: iso === todayIso,
      };
    });
  }, [weekOffset, billDatesSet, todayIso]);

  const monthGridDays = useMemo(() => {
    const first = new Date(periodYear, periodMonth - 1, 1);
    const totalDays = new Date(periodYear, periodMonth, 0).getDate();
    const startOffset = (first.getDay() + 6) % 7; // Senin = 0
    const cells: Array<{ iso: string; num: number; hasDot: boolean } | null> = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let day = 1; day <= totalDays; day++) {
      const iso = `${periodYear}-${String(periodMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      cells.push({ iso, num: day, hasDot: billDatesSet.has(iso) });
    }
    return cells;
  }, [periodYear, periodMonth, billDatesSet]);

  const isPaid = (b: TvBillItem) => b.status === 'paid' || b.is_paid === true;

  const rutinCount = useMemo(
    () =>
      bills.filter(
        (b) =>
          b.bill_type === 'REGULAR' &&
          !isPaid(b) &&
          (!selectedIsoDate || b.due_date === selectedIsoDate),
      ).length,
    [bills, selectedIsoDate],
  );
  const hutangCount = useMemo(
    () =>
      bills.filter(
        (b) =>
          (b.bill_type === 'INSTALLMENT' || b.bill_type === 'ARREARS') &&
          !isPaid(b) &&
          (!selectedIsoDate || b.due_date === selectedIsoDate),
      ).length,
    [bills, selectedIsoDate],
  );

  const visibleBills = useMemo(() => {
    const base =
      subTab === 'hutang'
        ? bills.filter((b) => b.bill_type === 'INSTALLMENT' || b.bill_type === 'ARREARS')
        : bills.filter((b) => b.bill_type === 'REGULAR');
    if (!selectedIsoDate) return base;
    return base.filter((b) => b.due_date === selectedIsoDate);
  }, [bills, subTab, selectedIsoDate]);

  const unpaidAll = visibleBills.filter((b) => !isPaid(b));
  const paidBills = visibleBills.filter((b) => isPaid(b));
  const urgentBills = unpaidAll.slice(0, 1);
  const upcomingBills = unpaidAll.slice(1);
  const totalPaidAmount = paidBills.reduce(
    (sum, b) => sum + (b.paid_amount && b.paid_amount > 0 ? b.paid_amount : (b.original_amount ?? b.amount)),
    0,
  );

  const claims = claimsData?.claims ?? [];
  const activeClaims = claims.filter((c) => c.status !== 'SETTLED');
  const claimSummary = claimsData?.summary;

  const openAddBill = (kind: 'RECURRING_BILL' | 'ARREARS') => {
    setEditingBill(null);
    setBillKind(kind);
    setDebtTitle('');
    setDebtAmount('');
    setDebtDueDate(toIsoDate(new Date()));
    setDebtCoaId(expenseCoas[0]?.id ?? '');
    setDebtIsRecurring(kind === 'RECURRING_BILL');
    setDebtError(null);
    setDebtModalOpen(true);
  };

  const openEditBill = (b: TvBillItem) => {
    setEditingBill(b);
    setBillKind(b.bill_type === 'REGULAR' ? 'RECURRING_BILL' : 'ARREARS');
    setDebtTitle(b.title);
    setDebtAmount(String(b.original_amount ?? b.amount));
    setDebtDueDate(b.due_date);
    setDebtCoaId(b.coa_id ?? expenseCoas[0]?.id ?? '');
    setDebtIsRecurring(b.is_recurring ?? b.bill_type === 'REGULAR');
    setDebtError(null);
    setDebtModalOpen(true);
  };

  const handleSaveDebt = async (e: FormEvent) => {
    e.preventDefault();
    const amt = Math.round(Number(debtAmount));
    if (!debtTitle.trim() || !amt || amt <= 0) return;
    setSavingDebt(true);
    setDebtError(null);
    try {
      const res = editingBill
        ? await moneyApi.updateBill(editingBill.id, {
            title: debtTitle.trim(),
            amount: amt,
            due_date: debtDueDate,
            coa_id: debtCoaId || undefined,
            is_recurring: billKind === 'RECURRING_BILL' ? debtIsRecurring : undefined,
          })
        : await moneyApi.createBill({
            title: debtTitle.trim(),
            amount: amt,
            due_date: debtDueDate,
            coa_id: debtCoaId || expenseCoas[0]?.id || 'coa_14',
            kind: billKind,
            is_recurring: billKind === 'RECURRING_BILL' ? debtIsRecurring : undefined,
          });
      if (res.error) {
        setDebtError(res.error);
        return;
      }
      setDebtModalOpen(false);
      await onChanged();
    } finally {
      setSavingDebt(false);
    }
  };

  const handleAddReminder = async (e: FormEvent) => {
    e.preventDefault();
    if (!remTitle.trim() || !remAt) return;
    if (remPush && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      await Notification.requestPermission().catch(() => undefined);
    }
    await catatuApi.createReminder({
      title: remTitle.trim(),
      remind_at: new Date(remAt).toISOString(),
      enable_alarm: remAlarm,
      enable_push: remPush,
    });
    setRemTitle('');
    await loadReminders();
  };

  return (
    <div className="flex flex-col gap-3.5 pb-2">
      {/* Active Ringing Alarm Banner */}
      {ringingReminder && (
        <div className="flex items-center justify-between gap-2 rounded-[20px] border border-red-300 bg-red-50 p-3.5 shadow-md">
          <div className="flex items-center gap-2.5">
            <AlarmClock className="h-5 w-5 animate-bounce text-red-700" />
            <div>
              <p className="text-[13px] font-bold text-red-900">ALARM: {ringingReminder.title}</p>
              <p className="text-[11px] text-red-700">Pengingat berbunyi sekarang</p>
            </div>
          </div>
          <button
            type="button"
            onClick={async () => {
              const id = ringingReminder.id;
              setRingingReminder(null);
              await catatuApi.updateReminder(id, { is_done: true });
              await loadReminders();
            }}
            className="inline-flex items-center gap-1 rounded-full bg-red-700 px-3 py-1.5 text-[11.5px] font-semibold text-white"
          >
            <VolumeX className="h-3.5 w-3.5" /> Matikan
          </button>
        </div>
      )}

      {/* Strip Kalender Mingguan Real */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[14px] font-bold text-[#2B1E20]">
            <Calendar className="h-4 w-4 text-[#A63D17]" />
            <span>
              {MONTH_FULL_ID[(periodMonth - 1 + 12) % 12]} {periodYear}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMonthModalOpen(true)}
            className="rounded-full border border-[#E8DFD5] bg-white px-3 py-1 text-[11.5px] font-medium text-[#2B1E20]"
          >
            {selectedIsoDate ? `${selectedIsoDate} ⌄` : 'Semua tanggal ⌄'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-1">
          <button
            type="button"
            onClick={() => setWeekOffset((v) => v - 1)}
            aria-label="Minggu sebelumnya"
            className="p-1 text-[#8B817C]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="grid flex-1 grid-cols-7 gap-1 text-center">
            {weekDays.map((d) => {
              const isSel = selectedIsoDate === d.iso;
              return (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => setSelectedIsoDate((p) => (p === d.iso ? null : d.iso))}
                  className={`flex flex-col items-center rounded-2xl py-2 text-[11px] transition ${
                    isSel
                      ? 'bg-[#A63D17] font-bold text-white shadow-sm'
                      : d.isToday
                        ? 'bg-[#FEF3C7] font-semibold text-[#92400E]'
                        : 'text-[#6C625F]'
                  }`}
                >
                  <span>{d.day}</span>
                  <span className="mt-0.5 text-[13px] font-bold">{d.num}</span>
                  <span
                    className={`mt-1 h-1.5 w-1.5 rounded-full ${
                      d.hasDot ? (isSel ? 'bg-white' : 'bg-[#A63D17]') : 'bg-transparent'
                    }`}
                  />
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setWeekOffset((v) => v + 1)}
            aria-label="Minggu berikutnya"
            className="p-1 text-[#8B817C]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Segmented 3-Pill: Tagihan Rutin | Hutang | Pengingat */}
      <div className="grid grid-cols-3 rounded-full border border-[#E8DFD5] bg-[#F5EFE8] p-1 text-[12px]">
        <button
          type="button"
          onClick={() => {
            setSubTab('rutin');
            setShowPaidHistory(false);
          }}
          className={`rounded-full py-1.5 font-semibold transition ${
            subTab === 'rutin' ? 'bg-white text-[#2B1E20] shadow-sm' : 'text-[#6C625F]'
          }`}
        >
          Tagihan Rutin ({rutinCount})
        </button>
        <button
          type="button"
          onClick={() => {
            setSubTab('hutang');
            setShowPaidHistory(false);
          }}
          className={`rounded-full py-1.5 font-semibold transition ${
            subTab === 'hutang' ? 'bg-white text-[#2B1E20] shadow-sm' : 'text-[#6C625F]'
          }`}
        >
          Hutang ({hutangCount})
        </button>
        <button
          type="button"
          onClick={() => {
            setSubTab('custom');
            setShowPaidHistory(false);
          }}
          className={`rounded-full py-1.5 font-semibold transition ${
            subTab === 'custom' ? 'bg-white text-[#2B1E20] shadow-sm' : 'text-[#6C625F]'
          }`}
        >
          Alarm ({reminders.filter((r) => !r.is_done).length})
        </button>
      </div>

      {subTab === 'custom' ? (
        <section className="space-y-3">
          <form
            onSubmit={handleAddReminder}
            className="space-y-2.5 rounded-[20px] border border-[#E8DFD5] bg-white p-4 shadow-sm"
          >
            <div className="flex items-center gap-2 text-[13px] font-bold text-[#2B1E20]">
              <BellRing className="h-4 w-4 text-[#A63D17]" />
              <span>Tambah Pengingat &amp; Alarm Custom</span>
            </div>
            <input
              type="text"
              value={remTitle}
              onChange={(e) => setRemTitle(e.target.value)}
              required
              placeholder="Mis. Bayar CC Bank Mega sebelum jam 5 sore"
              className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 text-[12.5px] outline-none"
            />
            <input
              type="datetime-local"
              value={remAt}
              onChange={(e) => setRemAt(e.target.value)}
              required
              className="w-full rounded-xl border border-[#E2D6C8] bg-[#FAF6F0] px-3 py-2 font-mono text-[12.5px] outline-none"
            />
            <div className="flex items-center justify-between text-[12px]">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={remPush}
                  onChange={(e) => setRemPush(e.target.checked)}
                  className="accent-[#A63D17]"
                />
                Push Notif
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={remAlarm}
                  onChange={(e) => setRemAlarm(e.target.checked)}
                  className="accent-[#A63D17]"
                />
                Alarm Suara &amp; Getar
              </label>
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-[#A63D17] py-2 text-[12.5px] font-semibold text-white"
            >
              Simpan Pengingat
            </button>
          </form>

          <div className="space-y-2">
            {reminders.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-2 rounded-[18px] border border-[#E8DFD5] bg-white px-3.5 py-3 shadow-xs"
              >
                <div className="min-w-0">
                  <p
                    className={`truncate text-[13px] font-bold ${
                      r.is_done ? 'line-through text-[#8B817C]' : 'text-[#2B1E20]'
                    }`}
                  >
                    {r.title}
                  </p>
                  <p className="text-[11px] text-[#6C625F]">
                    {new Date(r.remind_at).toLocaleString('id-ID', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    {r.enable_alarm ? ' · Alarm' : ''}
                    {r.enable_push ? ' · Push' : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={async () => {
                      await catatuApi.updateReminder(r.id, { is_done: !r.is_done });
                      await loadReminders();
                    }}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      r.is_done ? 'bg-[#DDF3E4] text-[#1E6B43]' : 'bg-[#FAF6F0] text-[#2B1E20]'
                    }`}
                  >
                    {r.is_done ? '✓' : 'Selesai'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await catatuApi.deleteReminder(r.id);
                      await loadReminders();
                    }}
                    className="p-1 text-[#8B817C]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div className="relative min-h-[380px] overflow-hidden">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <button
                type="button"
                onClick={() => setShowPaidHistory(true)}
                className="text-[12.5px] font-semibold text-[#A63D17] underline decoration-[#A63D17] underline-offset-4 active:opacity-75"
              >
                Riwayat Lunas ({paidBills.length})
              </button>
              <button
                type="button"
                onClick={() => openAddBill(subTab === 'rutin' ? 'RECURRING_BILL' : 'ARREARS')}
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#A63D17] px-3 py-1.5 text-[11.5px] font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />{' '}
                {subTab === 'rutin' ? 'Tambah Tagihan' : 'Tambah Hutang'}
              </button>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-[#DDF3E4] bg-[#F3FBF6] px-3.5 py-2 text-[12px]">
              <span className="font-medium text-[#1E6B43]">Total Dibayar Periode Ini</span>
              <span className="font-mono font-bold tabular-nums text-[#1E6B43]">
                {formatIdr(totalPaidAmount, hideAmounts)}
              </span>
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
                          {(b.coa_name || expenseCoas.find((c) => c.id === b.coa_id)?.name) && (
                            <> · Pos: {b.coa_name || expenseCoas.find((c) => c.id === b.coa_id)?.name}</>
                          )}
                          {b.is_recurring ? ' · Rutin' : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E]">
                        {b.due_date}
                      </span>
                      {(subTab === 'hutang' || subTab === 'rutin') && (
                        <button
                          type="button"
                          onClick={() => openEditBill(b)}
                          className="p-1 text-[#6C625F]"
                          aria-label={subTab === 'rutin' ? 'Edit tagihan' : 'Edit hutang'}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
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
                          {(b.coa_name || expenseCoas.find((c) => c.id === b.coa_id)?.name) && (
                            <> · {b.coa_name || expenseCoas.find((c) => c.id === b.coa_id)?.name}</>
                          )}
                          {b.is_recurring ? ' · Rutin' : ''}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-mono text-[13px] font-bold tabular-nums text-[#2B1E20]">
                        {formatIdr(b.amount, hideAmounts)}
                      </p>
                      <div className="mt-0.5 flex items-center justify-end gap-2">
                        {(subTab === 'hutang' || subTab === 'rutin') && (
                          <button
                            type="button"
                            onClick={() => openEditBill(b)}
                            className="text-[11px] font-medium text-[#6C625F]"
                          >
                            Edit
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onPayBill(b)}
                          className="text-[11px] font-semibold text-[#A63D17]"
                        >
                          Tandai lunas
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </section>
          )}

          {unpaidAll.length === 0 && activeClaims.length === 0 && (
            <div className="rounded-[20px] border border-[#E8DFD5] bg-white p-6 text-center text-[12.5px] text-[#6C625F]">
              Tidak ada tagihan atau hutang belum lunas di pilihan ini.
            </div>
          )}
          </div>

          {/* Slide-in Riwayat Lunas Overlay (dari kanan ke kiri menimpa halaman utama) */}
          <AnimatePresence>
            {showPaidHistory && (
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                className="absolute inset-0 z-10 space-y-2.5 overflow-y-auto bg-[#FAF6F0] pb-4"
              >
                <div className="flex items-center justify-between gap-2 px-0.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setShowPaidHistory(false)}
                    className="text-[12.5px] font-semibold text-[#A63D17] underline decoration-[#A63D17] underline-offset-4 active:opacity-75"
                  >
                    ← Kembali
                  </button>
                  <span className="text-[12px] font-bold text-[#2B1E20]">
                    Riwayat Lunas · {subTab === 'rutin' ? 'Tagihan Rutin' : 'Hutang'} ({paidBills.length})
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-[#DDF3E4] bg-[#F3FBF6] px-3.5 py-2 text-[12px]">
                  <span className="font-medium text-[#1E6B43]">Total Dibayar Periode Ini</span>
                  <span className="font-mono font-bold tabular-nums text-[#1E6B43]">
                    {formatIdr(totalPaidAmount, hideAmounts)}
                  </span>
                </div>

                {paidBills.length === 0 ? (
                  <div className="rounded-[20px] border border-[#E8DFD5] bg-white p-6 text-center text-[12.5px] text-[#6C625F]">
                    Belum ada riwayat lunas pada periode ini.
                  </div>
                ) : (
                  <div className="space-y-2">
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
                            <p className="text-[11.5px] text-[#6C625F]">
                              Lunas · {b.due_date}
                              {(b.coa_name || expenseCoas.find((c) => c.id === b.coa_id)?.name) && (
                                <> · {b.coa_name || expenseCoas.find((c) => c.id === b.coa_id)?.name}</>
                              )}
                            </p>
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
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Modal Kalender 1 Bulan Penuh */}
      {monthModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center"
          onClick={() => setMonthModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-3 rounded-[24px] border border-[#E8DFD5] bg-[#FAF6F0] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#2B1E20]">
                Kalender {MONTH_FULL_ID[(periodMonth - 1 + 12) % 12]} {periodYear}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setSelectedIsoDate(null);
                  setMonthModalOpen(false);
                }}
                className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#A63D17]"
              >
                Semua tanggal
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[10.5px] font-semibold text-[#6C625F]">
              {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {monthGridDays.map((cell, idx) =>
                cell ? (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => {
                      setSelectedIsoDate(cell.iso);
                      setMonthModalOpen(false);
                    }}
                    className={`flex flex-col items-center rounded-xl py-2 text-[12px] font-semibold ${
                      selectedIsoDate === cell.iso
                        ? 'bg-[#A63D17] text-white'
                        : 'bg-white text-[#2B1E20]'
                    }`}
                  >
                    <span>{cell.num}</span>
                    <span
                      className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                        cell.hasDot
                          ? selectedIsoDate === cell.iso
                            ? 'bg-white'
                            : 'bg-[#A63D17]'
                          : 'bg-transparent'
                      }`}
                    />
                  </button>
                ) : (
                  <div key={`empty-${idx}`} />
                ),
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Tagihan Rutin atau Hutang */}
      {debtModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center"
          onClick={() => setDebtModalOpen(false)}
        >
          <form
            onSubmit={handleSaveDebt}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-3 rounded-[24px] border border-[#E8DFD5] bg-[#FAF6F0] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[#2B1E20]">
                {editingBill
                  ? billKind === 'RECURRING_BILL'
                    ? 'Edit Tagihan Rutin'
                    : 'Edit Hutang'
                  : billKind === 'RECURRING_BILL'
                    ? 'Tambah Tagihan Rutin'
                    : 'Tambah Hutang'}
              </h3>
              <button
                type="button"
                onClick={() => setDebtModalOpen(false)}
                className="rounded-full p-1 text-[#6C625F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <input
              type="text"
              value={debtTitle}
              onChange={(e) => setDebtTitle(e.target.value)}
              required
              placeholder={
                billKind === 'RECURRING_BILL'
                  ? 'Nama tagihan rutin (mis. WiFi Biznet, Listrik PLN)'
                  : 'Nama hutang (mis. OVO PayLater)'
              }
              className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 text-[13px]"
            />
            <input
              type="number"
              value={debtAmount}
              onChange={(e) => setDebtAmount(e.target.value)}
              required
              placeholder="Nominal (Rp)"
              className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 font-mono text-[13px]"
            />
            <input
              type="date"
              value={debtDueDate}
              onChange={(e) => setDebtDueDate(e.target.value)}
              required
              className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 font-mono text-[13px]"
            />
            <select
              value={debtCoaId}
              onChange={(e) => setDebtCoaId(e.target.value)}
              className="w-full rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 text-[13px]"
            >
              {expenseCoas.map((c) => (
                <option key={c.id} value={c.id}>
                  Pos: {c.name}
                </option>
              ))}
            </select>
            {billKind === 'RECURRING_BILL' && (
              <label className="flex items-center gap-2 rounded-xl border border-[#E2D6C8] bg-white px-3 py-2 text-[12.5px] font-medium text-[#2B1E20]">
                <input
                  type="checkbox"
                  checked={debtIsRecurring}
                  onChange={(e) => setDebtIsRecurring(e.target.checked)}
                  className="accent-[#A63D17]"
                />
                Berulang tiap siklus bulan depan
              </label>
            )}
            {debtError && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-[12px] text-red-700">{debtError}</p>
            )}
            <button
              type="submit"
              disabled={savingDebt}
              className="w-full rounded-full bg-[#A63D17] py-2.5 text-[13px] font-semibold text-white disabled:opacity-50"
            >
              {savingDebt
                ? 'Menyimpan...'
                : editingBill
                  ? 'Simpan Perubahan'
                  : billKind === 'RECURRING_BILL'
                    ? 'Simpan Tagihan Rutin'
                    : 'Simpan Hutang'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
