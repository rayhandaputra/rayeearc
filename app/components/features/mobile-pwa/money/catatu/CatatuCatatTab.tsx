import { useState, type FormEvent } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import {
  ArrowRight,
  Bell,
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
      if (!res.error) {
        setNotedMsgIds((p) => ({ ...p, [msgId]: true }));
      }
    } finally {
      setNotingMsgId(null);
    }
  };

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: '/api/money/agent/chat' }),
  });

  const isStreaming = status === 'submitted' || status === 'streaming';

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

  return (
    <div className="flex flex-col gap-3 pb-2">
      {/* Banner Transfer Suami */}
      {latestBatch ? (
        <button
          type="button"
          onClick={onGoToRencana}
          className="flex items-center justify-between gap-3 rounded-[18px] border border-[#E8DFD5] bg-[#F5EFE8] px-3.5 py-2.5 text-left transition active:scale-[0.99]"
        >
          <div className="flex items-center gap-2.5">
            <Wallet className="h-4 w-4 shrink-0 text-[#A63D17]" />
            <span className="text-[12px] font-medium leading-snug text-[#2B1E20]">
              Transfer Suami{' '}
              <strong className="font-mono tabular-nums">
                {formatIdr(latestBatch.total_amount, hideAmounts)}
              </strong>{' '}
              sudah masuk • Lihat rincian di tab Rencana
            </span>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-[#A63D17]" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onGoToRencana}
          className="flex items-center justify-between gap-3 rounded-[18px] border border-[#E8DFD5] bg-[#F5EFE8] px-3.5 py-2.5 text-left"
        >
          <div className="flex items-center gap-2.5">
            <Wallet className="h-4 w-4 shrink-0 text-[#A63D17]" />
            <span className="text-[12px] font-medium text-[#2B1E20]">
              Lihat rincian alokasi &amp; kantong di tab Rencana
            </span>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-[#A63D17]" />
        </button>
      )}

      {/* Date Divider */}
      <div className="flex justify-center">
        <span className="rounded-full border border-[#E8DFD5] bg-white px-3.5 py-1 text-[11px] font-medium text-[#6C625F]">
          Hari Ini · Siklus Aktif
        </span>
      </div>

      {/* Riwayat singkat jika belum ada chat */}
      {messages.length === 0 && (
        <div className="space-y-3">
          {recentActivities.slice(0, 2).map((act) => (
            <div key={act.id} className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8DFD5] bg-white px-3 py-1 text-[11px] text-[#6C625F]">
                <Sparkles className="h-3 w-3 text-[#A63D17]" />
                Oke, dicatat ke {act.category_name}
              </div>
              <div className="rounded-[20px] border border-[#E8DFD5] bg-white p-3.5 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBEAE3] text-[#A63D17]">
                      <ShoppingBag className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[14px] font-bold text-[#2B1E20]">{act.description}</p>
                      <p className="text-[11.5px] text-[#6C625F]">
                        {act.category_name} · {act.date}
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
                    Lihat kantong
                  </button>
                </div>
              </div>
            </div>
          ))}

          {recentActivities.length === 0 && (
            <div className="rounded-[20px] border border-dashed border-[#DFD5CA] bg-white/80 p-4 text-center text-[12px] text-[#6C625F]">
              Ketik catatan harian seperti <strong>&quot;Beras AEON 74.500 pakai CC Bank Mega&quot;</strong> atau{' '}
              <strong>&quot;Bensin motor 25.000&quot;</strong>.
            </div>
          )}
        </div>
      )}

      {/* Live Chat Stream */}
      {messages.map((message, idx) => {
        const isUser = message.role === 'user';
        const prevUserText = (() => {
          for (let k = idx - 1; k >= 0; k--) {
            if (messages[k].role === 'user' && Array.isArray(messages[k].parts)) {
              const t = messages[k].parts
                .filter((p): p is { type: 'text'; text: string } => p.type === 'text' && typeof p.text === 'string')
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
                <div className="max-w-[78%] rounded-[18px] rounded-br-sm bg-[#A63D17] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-white shadow-sm">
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
                  className="rounded-[20px] border border-[#E8DFD5] bg-white p-3.5 shadow-sm"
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

      {/* Summary Strip + Quick Chips + Input Bar */}
      <div className="mt-1 space-y-2 rounded-[20px] border border-[#E8DFD5] bg-white p-3 shadow-sm">
        {showStrip && (
          <div className="flex items-center justify-between border-b border-[#F2EAE2] pb-2 text-[11.5px]">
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

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={onOpenQuickRecord}
            className="inline-flex items-center gap-1 rounded-full border border-[#E8DFD5] bg-[#FAF6F0] px-2.5 py-1 text-[11px] font-medium text-[#2B1E20]"
          >
            <Zap className="h-3 w-3 text-[#A63D17]" /> Catat Cepat
          </button>
          <button
            type="button"
            onClick={() => void submitText('Berapa sisa uang bebas siklus ini?')}
            className="inline-flex items-center gap-1 rounded-full border border-[#E8DFD5] bg-[#FAF6F0] px-2.5 py-1 text-[11px] font-medium text-[#2B1E20]"
          >
            <Mic className="h-3 w-3 text-[#A63D17]" /> Cek Uang Bebas
          </button>
          <button
            type="button"
            onClick={onGoToRencana}
            className="inline-flex items-center gap-1 rounded-full border border-[#E8DFD5] bg-[#FAF6F0] px-2.5 py-1 text-[11px] font-medium text-[#2B1E20]"
          >
            <FolderKanban className="h-3 w-3 text-[#A63D17]" /> Lihat Kantong
          </button>
          <button
            type="button"
            onClick={onGoToPengingat}
            className="inline-flex items-center gap-1 rounded-full border border-[#E8DFD5] bg-[#FAF6F0] px-2.5 py-1 text-[11px] font-medium text-[#2B1E20]"
          >
            <Bell className="h-3 w-3 text-[#A63D17]" /> Cek Tagihan
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <div className="flex min-w-0 flex-1 items-center rounded-full border border-[#E2D6C8] bg-[#FAF6F0] px-3.5 py-2">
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
