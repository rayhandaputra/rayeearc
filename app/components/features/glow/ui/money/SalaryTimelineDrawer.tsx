import { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Clock, X } from 'lucide-react';
import { moneyApi } from '~/modules/glow/api';
import type { SalaryTimelineResponse } from '../../types';
import { idr, parseIdrInt } from './format';

interface SalaryTimelineDrawerProps {
  open: boolean;
  onClose: () => void;
  currentYear: number;
  onChanged: () => void;
}

export function SalaryTimelineDrawer({
  open,
  onClose,
  currentYear,
  onChanged,
}: SalaryTimelineDrawerProps) {
  const [data, setData] = useState<SalaryTimelineResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [effectiveFrom, setEffectiveFrom] = useState(`${currentYear + 1}-01`);
  const [amountInput, setAmountInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fromKey = `${currentYear}-01`;
  const toKey = `${currentYear + 1}-06`;

  const loadTimeline = async () => {
    setLoading(true);
    setErrorMsg(null);
    const res = await moneyApi.getSalaryTimeline(fromKey, toKey);
    if (res.error) setErrorMsg(res.error);
    if (res.data) setData(res.data);
    setLoading(false);
  };

  useEffect(() => {
    if (open) {
      void loadTimeline();
    }
  }, [open, currentYear]);

  if (!open) return null;

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseIdrInt(amountInput);
    if (!effectiveFrom || val <= 0) return;
    setSaving(true);
    setErrorMsg(null);
    const res = await moneyApi.upsertSalarySchedule({
      effective_from: effectiveFrom,
      amount: val,
    });
    setSaving(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setAmountInput('');
    await loadTimeline();
    onChanged();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#281c1d]/30 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-md flex-col border-l border-[#e5ded6] bg-[#faf8f5] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e5ded6] px-5 py-4">
          <div>
            <h3 className="text-[16px] font-semibold text-[#2b1e20]">Timeline &amp; Proyeksi Gaji</h3>
            <p className="text-[11.5px] text-[#8b817c]">
              Pencatatan otomatis tiap tanggal {data?.payday ?? 28} · Proyeksi &amp; riwayat aktual
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e3dcd5] bg-white text-[#6c625f] hover:bg-[#efeae4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={handleSaveSchedule}
          className="border-b border-[#ede7e0] bg-[#f7f4f1] px-5 py-3.5"
        >
          <p className="text-[11.5px] font-semibold text-[#2b1e20]">
            Atur / Update Kenaikan Gaji Tahunan
          </p>
          <div className="mt-2 flex gap-2">
            <input
              type="month"
              value={effectiveFrom}
              onChange={(e) => setEffectiveFrom(e.target.value)}
              className="w-36 rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-[12px] text-[#2b1e20] outline-none"
            />
            <input
              type="text"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="Nominal Rp (mis. 6500000)"
              className="min-w-0 flex-1 rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-[12px] tabular-nums text-[#2b1e20] outline-none"
            />
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#281c1d] px-3 py-1.5 text-[12px] font-medium text-[#fffcfa] disabled:opacity-50"
            >
              {saving ? '...' : 'Simpan'}
            </button>
          </div>
        </form>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {errorMsg && (
            <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
              {errorMsg}
            </div>
          )}

          {loading ? (
            <p className="text-[12.5px] text-[#8b817c]">Memuat timeline gaji...</p>
          ) : (
            <ul className="divide-y divide-[#ede7e0] rounded-2xl border border-[#e5ded6] bg-white px-3.5">
              {(data?.timeline ?? []).map((item) => (
                <li
                  key={item.period_key}
                  className={`flex items-center justify-between gap-2 py-3 ${
                    item.is_transition ? 'bg-emerald-50/40 -mx-3.5 px-3.5' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      {item.status_ui === 'POSTED' ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#3f8f5f]" />
                      ) : (
                        <Clock className="h-3.5 w-3.5 shrink-0 text-[#8b817c]" />
                      )}
                      <span className="text-[12.5px] font-medium text-[#2b1e20]">{item.label}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${
                          item.status_ui === 'POSTED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-[#efeae4] text-[#6c625f]'
                        }`}
                      >
                        {item.status_ui === 'POSTED' ? 'Tercatat' : 'Proyeksi'}
                      </span>
                    </div>
                    {item.is_transition && item.delta_prev !== 0 && (
                      <p className="mt-0.5 flex items-center gap-0.5 text-[10.5px] font-medium text-emerald-700">
                        <ArrowUpRight className="h-3 w-3" />
                        Kenaikan {idr(item.delta_prev)}
                      </p>
                    )}
                  </div>
                  <span className="text-[12.5px] font-semibold tabular-nums text-[#2b1e20]">
                    {idr(item.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
