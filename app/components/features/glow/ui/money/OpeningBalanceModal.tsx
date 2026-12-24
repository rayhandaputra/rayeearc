import { useEffect, useMemo, useState } from 'react';
import { X, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import { moneyApi } from '~/modules/glow/api';
import type { OpeningBalanceAccountItem } from '../../types';

interface OpeningBalanceModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
}

function formatRupiah(value: number): string {
  const abs = Math.abs(Math.round(value));
  const formatted = abs.toLocaleString('id-ID');
  return value < 0 ? `-Rp ${formatted}` : `Rp ${formatted}`;
}

export function OpeningBalanceModal({ open, onClose, onSaved }: OpeningBalanceModalProps) {
  const [cutoffDate, setCutoffDate] = useState('2026-12-28');
  const [accounts, setAccounts] = useState<OpeningBalanceAccountItem[]>([]);
  const [balances, setBalances] = useState<Record<string, string>>({});
  const [activeJournalId, setActiveJournalId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSuccessMsg(null);
    setLoading(true);
    moneyApi
      .getOpeningBalancePreview(cutoffDate)
      .then((res) => {
        if (res.error || !res.data) {
          setError(res.error ?? 'Gagal memuat preview saldo awal.');
          return;
        }
        setAccounts(res.data.accounts);
        setActiveJournalId(res.data.active_opening_journal_id);
        const init: Record<string, string> = {};
        for (const acc of res.data.accounts) {
          init[acc.id] = String(acc.balance ?? 0);
        }
        setBalances(init);
      })
      .finally(() => setLoading(false));
  }, [open, cutoffDate]);

  const parsedItems = useMemo(
    () =>
      accounts.map((acc) => ({
        ...acc,
        numericBalance: Math.max(0, Math.round(Number(balances[acc.id] ?? 0) || 0)),
      })),
    [accounts, balances],
  );

  const totals = useMemo(() => {
    let totalAssets = 0;
    let totalLiabilities = 0;
    for (const item of parsedItems) {
      if (item.type === 'ASSET') totalAssets += item.numericBalance;
      else totalLiabilities += item.numericBalance;
    }
    return {
      totalAssets,
      totalLiabilities,
      equity: totalAssets - totalLiabilities,
    };
  }, [parsedItems]);

  if (!open) return null;

  const handleSubmit = async (repost: boolean) => {
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const res = await moneyApi.postOpeningBalance({
        cutoff_date: cutoffDate,
        repost,
        items: parsedItems.map((item) => ({
          coa_id: item.id,
          balance: item.numericBalance,
        })),
      });
      if (res.error || !res.data) {
        setError(res.error ?? 'Gagal menyimpan saldo awal.');
        return;
      }
      setActiveJournalId(res.data.journal_id);
      setSuccessMsg(
        repost
          ? 'Saldo awal lama dibalik dan saldo awal baru berhasil diposting.'
          : 'Saldo awal berhasil diposting.',
      );
      onSaved();
    } finally {
      setSubmitting(false);
    }
  };

  const assetItems = parsedItems.filter((item) => item.type === 'ASSET');
  const liabilityItems = parsedItems.filter((item) => item.type === 'LIABILITY');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-[#F5F2EC] shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200/80 bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-stone-900">Saldo Awal Cut-Off</h2>
            <p className="text-xs text-stone-500">
              Saldo awal cut-off 28 Des = saldo akhir 27 Des, sebelum gaji masuk.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
            aria-label="Tutup modal saldo awal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900">
            <p className="font-medium">
              Saldo awal cut-off 28 Des = saldo akhir 27 Des, sebelum gaji masuk.
            </p>
            <p className="mt-1 text-amber-800">
              Isi sisa pokok pinjaman/liabilitas secara manual sesuai kondisi aktual. Tabungan tidak
              masuk ke Kas &amp; Bank sehingga tidak menaikkan Dana Aman.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4">
            <label className="flex items-center gap-2 text-xs font-medium text-stone-700">
              <span>Tanggal Cut-Off:</span>
              <input
                type="date"
                value={cutoffDate}
                onChange={(e) => setCutoffDate(e.target.value)}
                className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-3 py-1.5 text-xs text-stone-900"
              />
            </label>
            {activeJournalId ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Saldo awal aktif ({activeJournalId})
              </span>
            ) : (
              <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600">
                Belum diposting
              </span>
            )}
          </div>

          {loading ? (
            <div className="rounded-2xl bg-white p-6 text-center text-sm text-stone-500">
              Memuat daftar akun...
            </div>
          ) : (
            <>
              <div className="space-y-2 rounded-2xl bg-white p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Aset (Kas, Bank &amp; Tabungan)
                </h3>
                <div className="space-y-2.5">
                  {assetItems.map((acc) => (
                    <div
                      key={acc.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-100 bg-[#FAF8F4] px-3 py-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-stone-400">{acc.code}</span>
                        <span className="text-sm font-medium text-stone-900">{acc.name}</span>
                        {acc.is_spendable_cash ? (
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                            Kas &amp; Bank
                          </span>
                        ) : (
                          <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[11px] font-medium text-stone-700">
                            Tabungan
                          </span>
                        )}
                      </div>
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={balances[acc.id] ?? '0'}
                        onChange={(e) =>
                          setBalances((prev) => ({ ...prev, [acc.id]: e.target.value }))
                        }
                        className="w-40 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-right text-sm font-medium text-stone-900"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 rounded-2xl bg-white p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Liabilitas (Sisa Pokok Cicilan &amp; Kartu Kredit)
                </h3>
                <div className="space-y-2.5">
                  {liabilityItems.map((acc) => (
                    <div
                      key={acc.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-100 bg-[#FAF8F4] px-3 py-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-stone-400">{acc.code}</span>
                        <span className="text-sm font-medium text-stone-900">{acc.name}</span>
                        <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-medium text-rose-800">
                          Liabilitas
                        </span>
                      </div>
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={balances[acc.id] ?? '0'}
                        onChange={(e) =>
                          setBalances((prev) => ({ ...prev, [acc.id]: e.target.value }))
                        }
                        className="w-40 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-right text-sm font-medium text-stone-900"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          <div className="grid grid-cols-3 gap-3 rounded-2xl bg-white p-4 text-center">
            <div>
              <p className="text-xs text-stone-500">Total Aset</p>
              <p className="mt-0.5 text-sm font-semibold text-stone-900">
                {formatRupiah(totals.totalAssets)}
              </p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Total Liabilitas</p>
              <p className="mt-0.5 text-sm font-semibold text-rose-600">
                {formatRupiah(totals.totalLiabilities)}
              </p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Ekuitas (Kekayaan Bersih)</p>
              <p className="mt-0.5 text-sm font-semibold text-emerald-700">
                {formatRupiah(totals.equity)}
              </p>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-xs text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-stone-200/80 bg-white px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-stone-200 px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            Tutup
          </button>
          {activeJournalId ? (
            <button
              type="button"
              disabled={submitting || loading}
              onClick={() => handleSubmit(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1917] px-5 py-2 text-xs font-medium text-white hover:bg-stone-800 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {submitting ? 'Memproses...' : 'Balik & Posting Ulang'}
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting || loading}
              onClick={() => handleSubmit(false)}
              className="rounded-full bg-[#1C1917] px-5 py-2 text-xs font-medium text-white hover:bg-stone-800 disabled:opacity-50"
            >
              {submitting ? 'Menyimpan...' : 'Posting Saldo Awal'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
