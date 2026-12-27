import { useState } from 'react';
import { X } from 'lucide-react';
import { moneyApi } from '~/modules/glow/api';
import type { CoaOption, FamilyMemberOption } from '../../types';
import { idr, parseIdrInt } from './format';

interface ArrearsModalProps {
  open: boolean;
  onClose: () => void;
  expenseCoas: CoaOption[];
  familyMembers: FamilyMemberOption[];
  defaultUserId?: string;
  onSaved: () => void;
}

export function ArrearsModal({
  open,
  onClose,
  expenseCoas,
  familyMembers,
  defaultUserId,
  onSaved,
}: ArrearsModalProps) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const selectableCoas = expenseCoas.filter((c) => !c.is_parent && c.id !== 'coa_12' && c.id !== 'coa_19');

  const [title, setTitle] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [coaId, setCoaId] = useState(selectableCoas[0]?.id ?? 'coa_06');
  const [holderUserId, setHolderUserId] = useState(
    defaultUserId || familyMembers[0]?.id || 'usr_husband',
  );
  const [dueDate, setDueDate] = useState(todayIso);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const parsedAmount = parseIdrInt(amountInput);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || parsedAmount <= 0) {
      setErrorMsg('Judul dan nominal wajib diisi.');
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);

    const res = await moneyApi.createBill({
      kind: 'ARREARS',
      title: title.trim(),
      amount: parsedAmount,
      coa_id: coaId,
      holder_user_id: holderUserId,
      due_date: dueDate,
      note: note.trim() || null,
    });

    setSubmitting(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }

    setTitle('');
    setAmountInput('');
    setNote('');
    onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#281c1d]/35 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md rounded-[24px] border border-[#e5ded6] bg-[#faf8f5] p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-semibold text-[#2b1e20]">Catat Dana Nunggak</h3>
            <p className="mt-0.5 text-[12px] text-[#6c625f]">
              Kewajiban dadakan di luar kas. Mengurangi Uang Bebas sampai dilunasi.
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

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
          {errorMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
              {errorMsg}
            </div>
          )}

          <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
            Keperluan / Judul Nunggak
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="mis. Bayar makan di luar"
              required
              className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none focus:border-[#281c1d]"
            />
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
              Nominal (Rp)
              <input
                type="text"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="50000"
                required
                className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
              />
              {parsedAmount > 0 && (
                <span className="text-[11px] text-[#6c625f]">{idr(parsedAmount)}</span>
              )}
            </label>

            <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
              Tanggal Kejadian
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-2 text-[12.5px] text-[#2b1e20] outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
              Kategori Beban
              <select
                value={coaId}
                onChange={(e) => setCoaId(e.target.value)}
                className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-2 text-[12.5px] text-[#2b1e20] outline-none"
              >
                {selectableCoas.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
              Penanggung Jawab
              <select
                value={holderUserId}
                onChange={(e) => setHolderUserId(e.target.value)}
                className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-2 text-[12.5px] text-[#2b1e20] outline-none"
              >
                {familyMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.member_label})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
            Catatan (Opsional)
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="mis. Nanti tutup dari anggaran bensin"
              className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none"
            />
          </label>

          <div className="mt-1 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-[12.5px] font-medium text-[#6c625f] hover:bg-[#efeae4]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting || !title.trim() || parsedAmount <= 0}
              className="rounded-xl bg-[#9a3412] px-5 py-2 text-[12.5px] font-semibold text-white disabled:opacity-50"
            >
              {submitting ? 'Menyimpan...' : 'Simpan Nunggak'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
