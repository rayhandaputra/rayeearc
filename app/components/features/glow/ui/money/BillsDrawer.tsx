import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Pencil, Trash2, X } from 'lucide-react';
import { moneyApi } from '~/modules/glow/api';
import type { ActiveBillOrInstallment, CoaOption, GroupedBillsResponse } from '../../types';
import { EditBillModal } from './EditBillModal';
import { formatDateShort, idr } from './format';
import { PaymentModal } from './PaymentModal';

interface BillsDrawerProps {
  open: boolean;
  onClose: () => void;
  assetCoas: CoaOption[];
  expenseCoas: CoaOption[];
  recordedBy: 'Suami' | 'Istri';
  onChanged: () => void;
}

export function BillsDrawer({
  open,
  onClose,
  assetCoas,
  expenseCoas,
  recordedBy,
  onChanged,
}: BillsDrawerProps) {
  const [tab, setTab] = useState<'unpaid' | 'paid'>('unpaid');
  const [data, setData] = useState<GroupedBillsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [payingItem, setPayingItem] = useState<ActiveBillOrInstallment | null>(null);
  const [editingItem, setEditingItem] = useState<ActiveBillOrInstallment | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadBills = async (status: 'unpaid' | 'paid') => {
    setLoading(true);
    setErrorMsg(null);
    const res = await moneyApi.getBills(status);
    if (res.error) setErrorMsg(res.error);
    if (res.data) setData(res.data);
    setLoading(false);
  };

  useEffect(() => {
    if (open) {
      void loadBills(tab);
    }
  }, [open, tab]);

  if (!open) return null;

  const handleDelete = async (item: ActiveBillOrInstallment) => {
    setErrorMsg(null);
    const targetId = item.loan_journal_id ?? item.id;
    const res = await moneyApi.deleteBill(targetId);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    await loadBills(tab);
    onChanged();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#281c1d]/30 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-md flex-col border-l border-[#e5ded6] bg-[#faf8f5] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e5ded6] px-5 py-4">
          <div>
            <h3 className="text-[16px] font-semibold text-[#2b1e20]">Tagihan Saya</h3>
            <p className="text-[11.5px] text-[#8b817c]">
              Tagihan rutin & cicilan hutang tabungan per tahun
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

        <div className="flex items-center justify-between gap-2 border-b border-[#ede7e0] px-5 py-3">
          <div className="flex gap-1 rounded-full border border-[#e3dcd5] bg-[#f7f4f1] p-1">
            {(['unpaid', 'paid'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-full px-3 py-1 text-[11.5px] font-medium transition-all ${
                  tab === t
                    ? 'bg-[#281c1d] text-[#fffcfa]'
                    : 'text-[#6c625f] hover:text-[#281c1d]'
                }`}
              >
                {t === 'unpaid' ? 'Belum Lunas' : 'Lunas'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {errorMsg && (
            <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
              {errorMsg}
            </div>
          )}

          {loading ? (
            <p className="text-[12.5px] text-[#8b817c]">Memuat daftar tagihan...</p>
          ) : !data || data.grouped.length === 0 ? (
            <p className="text-[12.5px] text-[#8b817c]">
              {tab === 'unpaid' ? 'Tidak ada tagihan aktif.' : 'Belum ada riwayat pembayaran.'}
            </p>
          ) : (
            <div className="flex flex-col gap-5">
              {data.grouped.map((group) => (
                <div key={group.year}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[13px] font-semibold text-[#2b1e20]">{group.year}</span>
                    <span className="text-[12px] font-medium tabular-nums text-[#8b817c]">
                      {idr(group.total_amount)}
                    </span>
                  </div>
                  <ul className="divide-y divide-[#ede7e0] rounded-2xl border border-[#e5ded6] bg-white px-3.5">
                    {group.items.map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-2 py-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            {tab === 'paid' ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#3f8f5f]" />
                            ) : (
                              <Clock className="h-3.5 w-3.5 shrink-0 text-[#d97736]" />
                            )}
                            <p className="truncate text-[12.5px] font-medium text-[#2b1e20]">
                              {item.title}
                            </p>
                          </div>
                          <p className="mt-0.5 text-[10.5px] text-[#a09690]">
                            {item.kind === 'INSTALLMENT' ? 'Cicilan Internal' : 'Tagihan'} ·{' '}
                            {formatDateShort(item.due_date)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[12.5px] font-semibold tabular-nums text-[#2b1e20]">
                            {idr(item.amount)}
                          </span>
                          {tab === 'unpaid' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => setEditingItem(item)}
                                aria-label={`Edit ${item.title}`}
                                className="rounded-lg p-1 text-[#8b817c] hover:bg-[#f7f4f1] hover:text-[#2b1e20]"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDelete(item)}
                                aria-label={`Hapus ${item.title}`}
                                className="rounded-lg p-1 text-[#8b817c] hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setPayingItem(item)}
                                className="rounded-lg bg-[#281c1d] px-2.5 py-1 text-[11px] font-medium text-[#fffcfa] hover:opacity-90"
                              >
                                Bayar
                              </button>
                            </>
                          ) : (
                            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                              Lunas ✓
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <PaymentModal
        key={payingItem?.id ?? 'closed'}
        item={payingItem}
        onClose={() => setPayingItem(null)}
        assetCoas={assetCoas}
        recordedBy={recordedBy}
        onPaid={() => {
          void loadBills(tab);
          onChanged();
        }}
      />
      <EditBillModal
        key={editingItem?.id ?? 'edit-closed'}
        item={editingItem}
        onClose={() => setEditingItem(null)}
        expenseCoas={expenseCoas}
        onSaved={() => {
          void loadBills(tab);
          onChanged();
        }}
      />
    </div>
  );
}
