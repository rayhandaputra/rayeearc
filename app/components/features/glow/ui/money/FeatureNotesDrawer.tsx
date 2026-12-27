import { useCallback, useEffect, useState } from 'react';
import { CheckSquare, Plus, Square, Trash2, X } from 'lucide-react';
import { moneyApi } from '~/modules/glow/api';

interface FeatureNoteItem {
  id: string;
  title: string;
  detail: string | null;
  category: string;
  is_done: boolean;
  created_on: string;
  modified_on: string;
}

const CATEGORIES = ['Keuangan', 'Anggaran', 'Tagihan', 'AI Assistant', 'Android TV', 'UI/UX'];

interface FeatureNotesDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function FeatureNotesDrawer({ open, onClose }: FeatureNotesDrawerProps) {
  const [notes, setNotes] = useState<FeatureNoteItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [category, setCategory] = useState('Keuangan');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadNotes = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    const res = await moneyApi.listFeatureNotes();
    setLoading(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setNotes(Array.isArray(res.data) ? res.data : []);
  }, []);

  useEffect(() => {
    if (open) {
      void loadNotes();
    }
  }, [open, loadNotes]);

  if (!open) return null;

  const doneCount = notes.filter((n) => n.is_done).length;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    setErrorMsg(null);
    const res = await moneyApi.createFeatureNote({
      title: title.trim(),
      detail: detail.trim() || null,
      category,
    });
    setSubmitting(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    setTitle('');
    setDetail('');
    void loadNotes();
  };

  const handleToggle = async (item: FeatureNoteItem) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, is_done: !n.is_done } : n)),
    );
    const res = await moneyApi.updateFeatureNote(item.id, { is_done: !item.is_done });
    if (res.error) {
      void loadNotes();
    }
  };

  const handleDelete = async (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    const res = await moneyApi.deleteFeatureNote(id);
    if (res.error) {
      void loadNotes();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#281c1d]/30 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-md flex-col border-l border-[#e5ded6] bg-[#faf8f5] shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#e5ded6] px-5 py-4">
          <div>
            <h2 className="text-[16px] font-semibold text-[#2b1e20]">
              Catatan Ide Fitur (Roadmap)
            </h2>
            <p className="mt-0.5 text-[12px] text-[#6c625f]">
              {notes.length > 0
                ? `${doneCount} / ${notes.length} ide selesai · Biar tidak lupa saat di rumah`
                : 'Simpan ide fitur kapan saja sebelum lupa'}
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

        <form onSubmit={handleAdd} className="border-b border-[#e5ded6] bg-white/60 p-4">
          {errorMsg && (
            <div className="mb-2.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
              {errorMsg}
            </div>
          )}
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ide fitur baru (mis. Pengingat listrik tgl 20)..."
            required
            className="w-full rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[13px] text-[#2b1e20] outline-none focus:border-[#9a3412]"
          />
          <textarea
            rows={2}
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            placeholder="Catatan singkat / alasan / contoh kejadian (opsional)"
            className="mt-2 w-full resize-none rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12px] text-[#2b1e20] outline-none focus:border-[#9a3412]"
          />
          <div className="mt-2 flex items-center justify-between gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-[12px] text-[#2b1e20] outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={submitting || !title.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#9a3412] px-4 py-1.5 text-[12.5px] font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              {submitting ? 'Menyimpan...' : 'Simpan Ide'}
            </button>
          </div>
        </form>

        <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
          {loading && notes.length === 0 ? (
            <p className="py-8 text-center text-[12.5px] text-[#6c625f]">Memuat catatan...</p>
          ) : notes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#dfd7cf] bg-white/50 p-6 text-center text-[12.5px] text-[#6c625f]">
              Belum ada catatan ide fitur.
              <br />
              Tulis di atas atau lewat AI Chat: <em>"catat ide fitur ..."</em>
            </div>
          ) : (
            notes.map((item) => (
              <div
                key={item.id}
                className={`flex items-start gap-2.5 rounded-2xl border p-3 ${
                  item.is_done
                    ? 'border-[#e5ded6]/70 bg-[#f4efe8]/70 opacity-75'
                    : 'border-[#e5ded6] bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => void handleToggle(item)}
                  aria-label={item.is_done ? 'Tandai belum selesai' : 'Tandai selesai'}
                  className="mt-0.5 shrink-0 text-[#9a3412]"
                >
                  {item.is_done ? (
                    <CheckSquare className="h-4.5 w-4.5 text-emerald-700" />
                  ) : (
                    <Square className="h-4.5 w-4.5 text-[#78716c]" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p
                      className={`text-[13px] font-semibold ${
                        item.is_done ? 'text-[#78716c] line-through' : 'text-[#2b1e20]'
                      }`}
                    >
                      {item.title}
                    </p>
                  </div>
                  {item.detail && (
                    <p className="mt-0.5 whitespace-pre-wrap text-[12px] text-[#57534e]">
                      {item.detail}
                    </p>
                  )}
                  <div className="mt-1.5 flex items-center gap-2 text-[10.5px] text-[#78716c]">
                    <span className="rounded-full bg-[#eae4dc] px-2 py-0.5 font-medium text-[#57534e]">
                      {item.category}
                    </span>
                    <span>
                      {new Date(item.created_on).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDelete(item.id)}
                  aria-label="Hapus catatan"
                  className="shrink-0 rounded-lg p-1.5 text-[#78716c] hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
