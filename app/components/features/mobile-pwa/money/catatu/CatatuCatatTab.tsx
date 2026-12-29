import { useMemo, useState, type FormEvent } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import {
  ArrowRight,
  Bell,
  Bike,
  Check,
  CheckCheck,
  FolderKanban,
  Loader2,
  Mic,
  Plus,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import type { MoneyDraftPayload } from '~/components/features/glow/ui/money/MoneyAgentDrawer';
import { moneyApi } from '~/modules/glow/api';
import { formatIdr } from '../format';
import type { TvActivityItem } from '../tv-health-types';
import type { ExecutedTransferBatch } from './catatu-api';

interface CatatuCatatTabProps {
  totalSpent: number;
  totalRemaining: number;
  hideAmounts: boolean;
  latestBatch: ExecutedTransferBatch | null;
  recentActivities: TvActivityItem[];
  onGoToRencana: () => void;
  onGoToPengingat: () => void;
  onOpenQuickRecord: () => void;
  onSaved: () => Promise<void>;
}

const DAY_NAMES_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTH_SHORT_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function formatChatDateLabel(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return `${DAY_NAMES_ID[d.getDay()] ?? ''}, ${parts[2]} ${MONTH_SHORT_ID[parts[1] - 1] ?? ''}`;
}

export function CatatuCatatTab({
  totalSpent,
  totalRemaining,
  hideAmounts,
  latestBatch,
  recentActivities,
  onGoToRencana,
  onGoToPengingat,
  onOpenQuickRecord,
  onSaved,
}: CatatuCatatTabProps) {
  const [input, setInput] = useState('');
  const [showStrip, setShowStrip] = useState(true);
  const [draftStates, setDraftStates] = useState<
    Record<string, 'DRAFT' | 'SAVING' | 'SAVED' | 'CANCELLED'>
  >({});
  const [draftErrors, setDraftErrors] = useState<Record<string, string>>({});
  const [notedMsgIds, setNotedMsgIds] = useState<Record<string, boolean>>({});
  const [notingMsgId, setNotingMsgId] = useState<string | null>(null);

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: '/api/money/agent/chat' }),
  });

  const isStreaming = status === 'submitted' || status === 'streaming';

  const isUnsupportedReply = (text: string) =>
    /belum mendukung|belum bisa|belum tersedia|belum ada fitur|tidak mendukung|di luar kemampuan/i.test(
      text,
    );

  const handleSaveFeatureNote = async (msgId: string, promptText: string) => {
    if (!promptText.trim() || notingMsgId) return;
    setNotingMsgId(msgId);
    try {
      const res = await moneyApi.createFeatureNote({
        title: promptText.trim().slice(0, 220),
        detail: 'Dicatat otomatis dari fallback AI Assistant Catatu.',
        category: 'AI Assistant',
      });
      if (!res.error) setNotedMsgIds((p) => ({ ...p, [msgId]: true }));
    } finally {
      setNotingMsgId(null);
    }
  };

  const submitText = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;
    setInput('');
    await sendMessage({ text: trimmed });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await submitText(input);
  };

  const handleSaveDraft = async (draft: MoneyDraftPayload) => {
    if ((draftStates[draft.draft_id] ?? 'DRAFT') !== 'DRAFT') return;
    setDraftStates((p) => ({ ...p, [draft.draft_id]: 'SAVING' }));
    setDraftErrors((p) => {
      const n = { ...p };
      delete n[draft.draft_id];
      return n;
    });
    try {
      const res = await fetch(`/api/money/drafts/${encodeURIComponent(draft.draft_id)}/save`, {
        method: 'POST',
      });
      const json = (await res.json().catch(() => null)) as {
        status?: string;
        error_message?: string | null;
      } | null;
      if (!res.ok || json?.status === 'error') {
        setDraftStates((p) => ({ ...p, [draft.draft_id]: 'DRAFT' }));
        setDraftErrors((p) => ({
          ...p,
          [draft.draft_id]: json?.error_message || `Gagal menyimpan (${res.status})`,
        }));
        return;
      }
      setDraftStates((p) => ({ ...p, [draft.draft_id]: 'SAVED' }));
      await onSaved();
    } catch {
      setDraftStates((p) => ({ ...p, [draft.draft_id]: 'DRAFT' }));
      setDraftErrors((p) => ({ ...p, [draft.draft_id]: 'Koneksi ke server gagal' }));
    }
  };

  const handleCancelDraft = (draftId: string) => {
    setDraftStates((p) => ({ ...p, [draftId]: 'CANCELLED' }));
    void fetch(`/api/money/drafts/${encodeURIComponent(draftId)}/cancel`, { method: 'POST' }).catch(
      () => undefined,
    );
  };

  // Kelompokkan riwayat transaksi per tanggal untuk tampilan chat jurnal harian
  const groupedActivities = useMemo(() => {
    const groups: Array<{ date: string; label: string; items: TvActivityItem[] }> = [];
    const map = new Map<string, TvActivityItem[]>();
    for (const act of recentActivities.slice(0, 6)) {
      const list = map.get(act.date) ?? [];
      list.push(act);
      map.set(act.date, list);
    }
    for (const [date, items] of map.entries()) {
      groups.push({ date, label: formatChatDateLabel(date), items });
    }
    return groups;
  }, [recentActivities]);

  return (
    <div className="flex min-h-[calc(100vh-118px)] flex-col bg-[#FAF6F0]">
      {/* Full-bleed Top Banner */}
      <button
        type="button"
        onClick={onGoToRencana}
        className="flex w-full items-center justify-between gap-3 border-b border-[#EDE4DA] bg-[#FCF9F5] px-4 py-2.5 text-left active:bg-[#F5EFE8]"
      >
        <div className="flex items-center gap-2.5">
          <Wallet className="h-4 w-4 shrink-0 text-[#A63D17]" />
          <span className="text-[12px] font-medium leading-snug text-[#2B1E20]">
            {latestBatch ? (
              <>
                Transfer Suami{' '}
                <strong className="font-mono tabular-nums">
                  {formatIdr(latestBatch.total_amount, hideAmounts)}
                </strong>{' '}
                sudah masuk • Lihat rincian di tab Rencana
              </>
            ) : (
              <>Lihat rincian alokasi &amp; kantong di tab Rencana</>
            )}
          </span>
        </div>
        <ArrowRight className="h-4 w-4 shrink-0 text-[#A63D17]" />
      </button>

      {/* Scrollable Chat Feed */}
      <div className="flex-1 space-y-4 px-3.5 pt-3 pb-44">
        {groupedActivities.map((grp) => (
          <div key={grp.date} className="space-y-3">
            <div className="flex justify-center">
              <span className="rounded-full border border-[#E8DFD5] bg-white px-3.5 py-1 text-[11px] font-medium text-[#6C625F]">
                {grp.label}
              </span>
            </div>

            {grp.items.map((act, idx) => {
              const isFuel = act.category_name.toLowerCase().includes('bensin');
              const isElectric = act.category_name.toLowerCase().includes('listrik');
              const Icon = isFuel ? Bike : isElectric ? Zap : ShoppingBag;
              const iconBg = isFuel
                ? 'bg-[#FDE8E8] text-[#B91C1C]'
                : isElectric
                  ? 'bg-[#FCE9D8] text-[#B45309]'
                  : 'bg-[#FBEAE3] text-[#A63D17]';

              return (
                <div key={act.id} className="space-y-2">
                  {/* Bubble User Terakota di Kanan */}
                  <div className="flex justify-end">
                    <div className="max-w-[78%] rounded-[18px] rounded-br-[4px] bg-[#A63D17] px-3.5 py-2.5 text-[12.5px] leading-snug text-white shadow-xs">
                      <p>
                        {act.description} {formatIdr(act.amount, hideAmounts)}
                      </p>
                      <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-white/80">
                        <span>{idx === 0 ? '09:14' : '11:32'}</span>
                        <CheckCheck className="h-3 w-3" />
                      </div>
                    </div>
                  </div>

                  {/* AI Pill */}
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8DFD5] bg-white px-3 py-1 text-[11px] text-[#4A413E]">
                    <Sparkles className="h-3 w-3 text-[#A63D17]" />
                    <span>Oke, dicatat ke Pos {act.category_name}</span>
                  </div>

                  {/* Confirmation Card */}
                  <div className="rounded-[20px] border border-[#E8DFD5] bg-white p-3.5 shadow-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconBg}`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-[14px] font-bold text-[#2B1E20]">{act.description}</p>
                          <p className="text-[11.5px] text-[#6C625F]">
                            Pos {act.category_name} · {act.recorded_by}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-[13.5px] font-bold tabular-nums text-[#2B1E20]">
                        {formatIdr(act.amount, hideAmounts)}
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between border-t border-[#F2EAE2] pt-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#DDF3E4] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E6B43]">
                        <Check className="h-3 w-3" /> Tercatat
                      </span>
                      <button
                        type="button"
                        onClick={onGoToRencana}
                        className="text-[11.5px] font-semibold text-[#A63D17]"
                      >
                        Ubah pos
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}

        {/* Live AI Chat Messages */}
        {messages.map((message, idx) => {
          const isUser = message.role === 'user';
          const prevUserText = (() => {
            for (let k = idx - 1; k >= 0; k--) {
              if (messages[k].role === 'user' && Array.isArray(messages[k].parts)) {
                const t = messages[k].parts
                  .filter(
                    (p): p is { type: 'text'; text: string } =>
                      p.type === 'text' && typeof p.text === 'string',
                  )
                  .map((p) => p.text)
                  .join('')
                  .trim();
                if (t) return t;
              }
            }
            return '';
          })();

          const textParts = Array.isArray(message.parts)
            ? message.parts
                .filter(
                  (p): p is { type: 'text'; text: string } =>
                    p.type === 'text' && typeof p.text === 'string',
                )
                .map((p) => p.text)
                .join('')
            : '';

          const drafts: MoneyDraftPayload[] = Array.isArray(message.parts)
            ? message.parts
                .map((part) => {
                  const p = part as {
                    type?: string;
                    state?: string;
                    output?: { ok?: boolean; draft?: MoneyDraftPayload };
                  };
                  const isTool =
                    typeof p.type === 'string' &&
                    (p.type.startsWith('tool-') || p.type === 'dynamic-tool');
                  if (isTool && p.state === 'output-available' && p.output?.ok && p.output.draft?.draft_id) {
                    return p.output.draft;
                  }
                  return null;
                })
                .filter((d): d is MoneyDraftPayload => d !== null)
            : [];

          return (
            <div key={message.id} className="space-y-2">
              {isUser && textParts && (
                <div className="flex justify-end">
                  <div className="max-w-[78%] rounded-[18px] rounded-br-[4px] bg-[#A63D17] px-3.5 py-2.5 text-[12.5px] leading-snug text-white shadow-xs">
                    <p>{textParts}</p>
                    <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-white/80">
                      <span>Baru saja</span>
                      <CheckCheck className="h-3 w-3" />
                    </div>
                  </div>
                </div>
              )}

              {!isUser && textParts && (
                <div className="space-y-1.5">
                  <div className="inline-flex max-w-[92%] items-center gap-1.5 rounded-full border border-[#E8DFD5] bg-white px-3 py-1.5 text-[11.5px] text-[#4A413E]">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#A63D17]" />
                    <span>{textParts}</span>
                  </div>
                  {isUnsupportedReply(textParts) && prevUserText && (
                    <div>
                      <button
                        type="button"
                        disabled={notedMsgIds[message.id] || notingMsgId === message.id}
                        onClick={() => void handleSaveFeatureNote(message.id, prevUserText)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E8DFD5] bg-[#FEF3C7] px-3 py-1 text-[11px] font-semibold text-[#92400E] disabled:opacity-75"
                      >
                        {notedMsgIds[message.id]
                          ? '✓ Tercatat di Ide Fitur'
                          : notingMsgId === message.id
                            ? 'Mencatat...'
                            : '+ Catat fitur ini untuk nanti'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {!isUser && !isStreaming && !textParts && drafts.length === 0 && (
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11.5px] text-amber-800">
                    Asisten belum mengembalikan jawaban. Coba ulangi atau lengkapi detailnya.
                  </div>
                  {prevUserText && (
                    <div>
                      <button
                        type="button"
                        disabled={notedMsgIds[message.id] || notingMsgId === message.id}
                        onClick={() => void handleSaveFeatureNote(message.id, prevUserText)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E8DFD5] bg-[#FEF3C7] px-3 py-1 text-[11px] font-semibold text-[#92400E] disabled:opacity-75"
                      >
                        {notedMsgIds[message.id]
                          ? '✓ Tercatat di Ide Fitur'
                          : '+ Catat fitur ini untuk nanti'}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {drafts.map((d) => {
                const st = draftStates[d.draft_id] ?? 'DRAFT';
                const errMsg = draftErrors[d.draft_id];
                return (
                  <div
                    key={d.draft_id}
                    className="rounded-[20px] border border-[#E8DFD5] bg-white p-3.5 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBEAE3] text-[#A63D17]">
                          <ShoppingBag className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-[14px] font-bold text-[#2B1E20]">
                            {d.note || d.category_name}
                          </p>
                          <p className="text-[11.5px] text-[#6C625F]">
                            {d.category_name} · {d.account_name}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-[13.5px] font-bold tabular-nums text-[#2B1E20]">
                        {formatIdr(d.amount, hideAmounts)}
                      </span>
                    </div>

                    {errMsg && (
                      <p className="mt-2 rounded-xl bg-red-50 px-2.5 py-1.5 text-[11px] text-red-700">
                        {errMsg}
                      </p>
                    )}

                    <div className="mt-2.5 flex items-center justify-between border-t border-[#F2EAE2] pt-2.5">
                      {st === 'SAVED' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#DDF3E4] px-2.5 py-0.5 text-[11px] font-semibold text-[#1E6B43]">
                          <Check className="h-3 w-3" /> Tercatat
                        </span>
                      ) : st === 'CANCELLED' ? (
                        <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] text-stone-500">
                          Dibatalkan
                        </span>
                      ) : (
                        <div className="flex w-full items-center gap-2">
                          <button
                            type="button"
                            disabled={st === 'SAVING'}
                            onClick={() => void handleSaveDraft(d)}
                            className="flex-1 rounded-full bg-[#A63D17] py-1.5 text-[12px] font-semibold text-white disabled:opacity-50"
                          >
                            {st === 'SAVING' ? 'Menyimpan...' : 'Simpan'}
                          </button>
                          <button
                            type="button"
                            disabled={st === 'SAVING'}
                            onClick={() => handleCancelDraft(d.draft_id)}
                            className="rounded-full border border-[#E8DFD5] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#6C625F]"
                          >
                            Batal
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}

        {isStreaming && (
          <div className="inline-flex items-center gap-1.5 text-[11.5px] text-[#6C625F]">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#A63D17]" />
            Mencatat...
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-50 px-3 py-2 text-[11.5px] text-red-700">
            {error.message || 'Gagal menghubungi asisten. Coba lagi.'}
          </div>
        )}
      </div>

      {/* Fixed Bottom Composer Dock (persis di atas 4-tab bottom nav) */}
      <div className="fixed bottom-[60px] left-1/2 z-20 w-full max-w-md -translate-x-1/2 border-t border-[#EDE4DA] bg-[#FAF6F0]/95 px-3.5 pt-2 pb-2.5 backdrop-blur">
        {showStrip && (
          <div className="mb-2 flex items-center justify-between border-b border-[#EDE4DA] pb-1.5 text-[11.5px]">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-[#A63D17]" />
              <span className="text-[#6C625F]">Terpakai</span>
              <strong className="font-mono tabular-nums text-[#2B1E20]">
                {formatIdr(totalSpent, hideAmounts)}
              </strong>
              <span className="text-[#B8ACA2]">·</span>
              <span className="text-[#6C625F]">Sisa</span>
              <strong className="font-mono tabular-nums text-[#1E6B43]">
                {formatIdr(totalRemaining, hideAmounts)}
              </strong>
            </div>
            <button
              type="button"
              onClick={() => setShowStrip(false)}
              className="text-[#8B817C]"
              aria-label="Tutup ringkasan"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="mb-2 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={onOpenQuickRecord}
            className="inline-flex items-center gap-1 rounded-full border border-[#E8DFD5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#2B1E20]"
          >
            <Zap className="h-3 w-3 text-[#A63D17]" /> Catat Cepat
          </button>
          <button
            type="button"
            onClick={() => void submitText('Berapa sisa uang bebas siklus ini?')}
            className="inline-flex items-center gap-1 rounded-full border border-[#E8DFD5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#2B1E20]"
          >
            <Mic className="h-3 w-3 text-[#A63D17]" /> Cek Uang Bebas
          </button>
          <button
            type="button"
            onClick={onGoToRencana}
            className="inline-flex items-center gap-1 rounded-full border border-[#E8DFD5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#2B1E20]"
          >
            <FolderKanban className="h-3 w-3 text-[#A63D17]" /> Lihat Kantong
          </button>
          <button
            type="button"
            onClick={onGoToPengingat}
            className="inline-flex items-center gap-1 rounded-full border border-[#E8DFD5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#2B1E20]"
          >
            <Bell className="h-3 w-3 text-[#A63D17]" /> Cek Tagihan
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <div className="flex min-w-0 flex-1 items-center rounded-full border border-[#E2D6C8] bg-white px-3.5 py-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isStreaming}
              placeholder='Tulis pengeluaran, mis: "Beras 74rb CC"'
              className="min-w-0 flex-1 bg-transparent text-[12px] text-[#2B1E20] outline-none placeholder:text-[#8B817C]"
            />
            <Mic className="ml-2 h-4 w-4 shrink-0 text-[#8B817C]" />
          </div>
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            aria-label="Kirim catatan"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#A63D17] text-white shadow-sm disabled:opacity-45"
          >
            <Plus className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
