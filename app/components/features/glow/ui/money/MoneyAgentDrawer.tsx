import { useEffect, useState, type FormEvent } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import Markdown from 'react-markdown';
import { Bot, Check, Loader2, Send, Sparkles, X } from 'lucide-react';
import { moneyApi } from '~/modules/glow/api';
import { formatDateShort, idr } from './format';

export interface MoneyDraftPayload {
  draft_id: string;
  status: 'DRAFT';
  kind: 'EXPENSE' | 'INCOME' | 'TRANSFER' | 'PAY_BILL' | 'PAY_ALLOWANCE';
  kind_label: string;
  amount: number;
  discount_amount: number;
  account_coa_id: string;
  account_name: string;
  target_coa_id: string | null;
  category_name: string;
  bill_or_installment_id: string | null;
  payment_type: 'DEBT_INSTALLMENT' | 'BILL_PAYMENT' | 'CC_ROLLOVER' | null;
  period_key: string | null;
  planned_transfer_id: string | null;
  transaction_date: string;
  note: string | null;
}

interface MoneyAgentDrawerProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

const QUICK_PROMPTS = [
  'Berapa sisa uang bebas siklus ini?',
  'Catat beli bensin 50rb pakai Bank Payroll',
  'Tagihan apa saja yang belum dibayar?',
];

export function MoneyAgentDrawer({ open, onClose, onSaved }: MoneyAgentDrawerProps) {
  const [input, setInput] = useState('');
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
        detail: 'Dicatat otomatis dari fallback AI Assistant.',
        category: 'AI Assistant',
      });
      if (!res.error) setNotedMsgIds((p) => ({ ...p, [msgId]: true }));
    } finally {
      setNotingMsgId(null);
    }
  };

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/money/agent/chat',
    }),
  });

  const isStreaming = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const submitPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;
    setInput('');
    await sendMessage({ text: trimmed });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await submitPrompt(input);
  };

  const handleSaveDraft = async (draft: MoneyDraftPayload) => {
    const current = draftStates[draft.draft_id] ?? 'DRAFT';
    if (current !== 'DRAFT') return;

    setDraftStates((prev) => ({ ...prev, [draft.draft_id]: 'SAVING' }));
    setDraftErrors((prev) => {
      const next = { ...prev };
      delete next[draft.draft_id];
      return next;
    });

    let errorMessage: string | null = null;
    try {
      const response = await fetch(`/api/money/drafts/${encodeURIComponent(draft.draft_id)}/save`, {
        method: 'POST',
      });
      const json = (await response.json().catch(() => null)) as {
        status?: string;
        error_message?: string | null;
      } | null;
      if (!response.ok || json?.status === 'error') {
        errorMessage = json?.error_message || `Gagal menyimpan (${response.status})`;
      }
    } catch {
      errorMessage = 'Koneksi ke server gagal';
    }

    if (errorMessage) {
      setDraftStates((prev) => ({ ...prev, [draft.draft_id]: 'DRAFT' }));
      setDraftErrors((prev) => ({ ...prev, [draft.draft_id]: errorMessage! }));
      return;
    }

    setDraftStates((prev) => ({ ...prev, [draft.draft_id]: 'SAVED' }));
    await onSaved();
  };

  const handleSaveAllDrafts = async (drafts: MoneyDraftPayload[]) => {
    const pending = drafts.filter((d) => (draftStates[d.draft_id] ?? 'DRAFT') === 'DRAFT');
    if (pending.length === 0) return;
    let savedAny = false;
    for (const draft of pending) {
      setDraftStates((prev) => ({ ...prev, [draft.draft_id]: 'SAVING' }));
      try {
        const res = await fetch(`/api/money/drafts/${encodeURIComponent(draft.draft_id)}/save`, {
          method: 'POST',
        });
        const json = (await res.json().catch(() => null)) as {
          status?: string;
          error_message?: string | null;
        } | null;
        if (!res.ok || json?.status === 'error') {
          setDraftStates((prev) => ({ ...prev, [draft.draft_id]: 'DRAFT' }));
          setDraftErrors((prev) => ({
            ...prev,
            [draft.draft_id]: json?.error_message || `Gagal menyimpan (${res.status})`,
          }));
        } else {
          setDraftStates((prev) => ({ ...prev, [draft.draft_id]: 'SAVED' }));
          savedAny = true;
        }
      } catch {
        setDraftStates((prev) => ({ ...prev, [draft.draft_id]: 'DRAFT' }));
        setDraftErrors((prev) => ({ ...prev, [draft.draft_id]: 'Koneksi ke server gagal' }));
      }
    }
    if (savedAny) await onSaved();
  };

  const handleCancelDraft = async (draftId: string) => {
    if ((draftStates[draftId] ?? 'DRAFT') !== 'DRAFT') return;
    setDraftStates((prev) => ({ ...prev, [draftId]: 'CANCELLED' }));
    void fetch(`/api/money/drafts/${encodeURIComponent(draftId)}/cancel`, {
      method: 'POST',
    }).catch(() => undefined);
  };

  return (
    <div className="fixed inset-0 z-[70] flex justify-end bg-black/40 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-md flex-col border-l border-[#e5ded6] bg-[#faf8f5] text-[#281c1d] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#e5ded6] bg-white px-4 py-3">
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-[#281c1d]" />
            <span className="text-sm font-semibold">Asisten Keuangan</span>
            <span className="rounded-full bg-[#f0ebe4] px-2 py-0.5 text-[10px] font-medium text-[#6c625f]">
              Mode Draf
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup asisten keuangan"
            className="rounded-lg p-1.5 text-[#6c625f] hover:bg-[#f4efe9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 px-4 pt-3">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isStreaming}
              onClick={() => void submitPrompt(prompt)}
              className="inline-flex items-center gap-1 rounded-full border border-[#e3dcd5] bg-white px-3 py-1 text-[11px] font-medium text-[#4d4340] hover:bg-[#f4efe9] disabled:opacity-50"
            >
              <Sparkles className="h-3 w-3 text-[#6c625f]" />
              {prompt}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
          {messages.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[#dfd7cf] bg-white/70 p-4 text-xs leading-relaxed text-[#6c625f]">
              Tanya sisa uang bebas, tagihan, atau minta dibuatkan draf catatan (contoh: &quot;Catat
              beli beras 150rb pakai Bank Payroll&quot;). Data hanya tersimpan setelah Anda menekan
              tombol <strong>Simpan</strong>.
            </div>
          )}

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
                    (part): part is { type: 'text'; text: string } =>
                      part.type === 'text' && typeof part.text === 'string',
                  )
                  .map((part) => part.text)
                  .join('')
              : '';

            const draftOutputs: MoneyDraftPayload[] = Array.isArray(message.parts)
              ? message.parts
                  .map((part) => {
                    const p = part as {
                      type?: string;
                      toolName?: string;
                      state?: string;
                      output?: { ok?: boolean; draft?: MoneyDraftPayload };
                    };
                    const isToolPart =
                      typeof p.type === 'string' &&
                      (p.type.startsWith('tool-') || p.type === 'dynamic-tool');
                    if (
                      isToolPart &&
                      p.state === 'output-available' &&
                      p.output?.ok &&
                      p.output.draft?.draft_id
                    ) {
                      return p.output.draft;
                    }
                    return null;
                  })
                  .filter((d): d is MoneyDraftPayload => d !== null)
              : [];

            const pendingDraftCount = draftOutputs.filter(
              (d) => (draftStates[d.draft_id] ?? 'DRAFT') === 'DRAFT',
            ).length;

            const emptyAssistantFallback =
              !isUser && !isStreaming && !textParts && draftOutputs.length === 0;

            return (
              <div key={message.id} className="space-y-2">
                {emptyAssistantFallback && (
                  <div className="space-y-1.5">
                    <div className="flex justify-start">
                      <div className="max-w-[88%] rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
                        Asisten belum memberikan jawaban. Coba kirim ulang atau lengkapi detailnya.
                      </div>
                    </div>
                    {prevUserText && (
                      <button
                        type="button"
                        disabled={notedMsgIds[message.id] || notingMsgId === message.id}
                        onClick={() => void handleSaveFeatureNote(message.id, prevUserText)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#e3dcd5] bg-[#FEF3C7] px-3 py-1 text-[11px] font-semibold text-[#92400E]"
                      >
                        {notedMsgIds[message.id]
                          ? '✓ Tercatat di Ide Fitur'
                          : '+ Catat fitur ini untuk nanti'}
                      </button>
                    )}
                  </div>
                )}
                {textParts && (
                  <div className="space-y-1.5">
                    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          isUser
                            ? 'bg-[#281c1d] text-white'
                            : 'border border-[#e5ded6] bg-white text-[#281c1d]'
                        }`}
                      >
                        {isUser ? (
                          <p className="whitespace-pre-wrap">{textParts}</p>
                        ) : (
                          <Markdown
                            components={{
                              p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                              ul: ({ children }) => (
                                <ul className="mb-2 list-disc space-y-1 pl-4 last:mb-0">
                                  {children}
                                </ul>
                              ),
                              li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                              strong: ({ children }) => (
                                <strong className="font-semibold">{children}</strong>
                              ),
                            }}
                          >
                            {textParts}
                          </Markdown>
                        )}
                      </div>
                    </div>
                    {!isUser && isUnsupportedReply(textParts) && prevUserText && (
                      <button
                        type="button"
                        disabled={notedMsgIds[message.id] || notingMsgId === message.id}
                        onClick={() => void handleSaveFeatureNote(message.id, prevUserText)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#e3dcd5] bg-[#FEF3C7] px-3 py-1 text-[11px] font-semibold text-[#92400E]"
                      >
                        {notedMsgIds[message.id]
                          ? '✓ Tercatat di Ide Fitur'
                          : '+ Catat fitur ini untuk nanti'}
                      </button>
                    )}
                  </div>
                )}

                {pendingDraftCount >= 2 && (
                  <button
                    type="button"
                    onClick={() => void handleSaveAllDrafts(draftOutputs)}
                    className="w-full rounded-xl bg-[#065f46] py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95"
                  >
                    Simpan Semua ({pendingDraftCount} Draf)
                  </button>
                )}

                {draftOutputs.map((draft) => {
                  const st = draftStates[draft.draft_id] ?? 'DRAFT';
                  const errMsg = draftErrors[draft.draft_id];
                  return (
                    <div
                      key={draft.draft_id}
                      className="rounded-2xl border border-[#dfd7cf] bg-white p-3.5 shadow-sm"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-[#6c625f]">
                          Draf · {draft.kind_label}
                        </span>
                        {st === 'SAVED' && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                            <Check className="h-3 w-3" /> Tersimpan
                          </span>
                        )}
                        {st === 'CANCELLED' && (
                          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10.5px] font-medium text-stone-500">
                            Dibatalkan
                          </span>
                        )}
                      </div>

                      <div className="space-y-1 text-xs text-[#281c1d]">
                        <div className="flex justify-between">
                          <span className="text-[#6c625f]">Jumlah</span>
                          <span className="font-semibold">
                            {idr(draft.amount)}
                            {draft.discount_amount > 0
                              ? ` (diskon ${idr(draft.discount_amount)})`
                              : ''}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#6c625f]">Rekening</span>
                          <span className="font-medium">{draft.account_name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#6c625f]">Kategori</span>
                          <span className="font-medium">{draft.category_name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#6c625f]">Tanggal</span>
                          <span className="font-medium">
                            {formatDateShort(draft.transaction_date)}
                          </span>
                        </div>
                        {draft.note && (
                          <div className="flex justify-between gap-3">
                            <span className="text-[#6c625f]">Catatan</span>
                            <span className="text-right text-[#4d4340]">{draft.note}</span>
                          </div>
                        )}
                      </div>

                      {errMsg && (
                        <p className="mt-2 rounded-lg bg-red-50 px-2.5 py-1.5 text-[11px] text-red-700">
                          {errMsg}
                        </p>
                      )}

                      {st === 'DRAFT' || st === 'SAVING' ? (
                        <div className="mt-3 flex gap-2">
                          <button
                            type="button"
                            disabled={st === 'SAVING'}
                            onClick={() => void handleSaveDraft(draft)}
                            className="flex-1 rounded-xl bg-[#281c1d] py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
                          >
                            {st === 'SAVING' ? 'Menyimpan...' : 'Simpan'}
                          </button>
                          <button
                            type="button"
                            disabled={st === 'SAVING'}
                            onClick={() => handleCancelDraft(draft.draft_id)}
                            className="rounded-xl border border-[#e3dcd5] bg-white px-4 py-2 text-xs font-medium text-[#6c625f] hover:bg-[#f4efe9] disabled:opacity-50"
                          >
                            Batal
                          </button>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            );
          })}

          {isStreaming && (
            <div className="flex items-center gap-1.5 text-xs text-[#6c625f]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Sedang mengecek data...
            </div>
          )}

          {error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
              {error.message || 'Gagal menghubungi asisten keuangan. Coba lagi.'}
            </p>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-[#e5ded6] bg-white p-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Mis. Catat bensin 50rb pakai Bank Payroll..."
            disabled={isStreaming}
            className="min-w-0 flex-1 rounded-xl border border-[#e3dcd5] bg-[#faf8f5] px-3 py-2 text-xs text-[#281c1d] outline-none placeholder:text-[#8a7f7a]"
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#281c1d] text-white hover:opacity-90 disabled:opacity-45"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
