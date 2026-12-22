import { useEffect, useState, type FormEvent } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import Markdown from 'react-markdown';
import { Bot, Loader2, Send, Sparkles, X } from 'lucide-react';
import { AGENT_CHAT_PROXY_URL } from '~/modules/brain/api';
import { AGENT_QUICK_PROMPTS } from '~/modules/brain/constant';

interface AgentCommandDrawerProps {
  open: boolean;
  isDark: boolean;
  onClose: () => void;
  onAgentFinished: () => Promise<void>;
}

export function AgentCommandDrawer({
  open,
  isDark,
  onClose,
  onAgentFinished,
}: AgentCommandDrawerProps) {
  const [input, setInput] = useState('');

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({
      api: AGENT_CHAT_PROXY_URL,
    }),
    onFinish: () => {
      void onAgentFinished();
    },
  });

  const isStreaming = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onClose();
      }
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

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
      <div
        className={`flex h-full w-full max-w-md flex-col border-l shadow-2xl ${
          isDark
            ? 'border-[#332d2a] bg-[#1e1a18] text-[#f5f0eb]'
            : 'border-[#dfd7cf] bg-[#fbf9f6] text-[#281c1d]'
        }`}
      >
        <div
          className={`flex items-center justify-between border-b px-4 py-3 ${
            isDark ? 'border-[#332d2a]' : 'border-[#e7dfd7]'
          }`}
        >
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-[#b86b68]" />
            <span className="text-sm font-semibold">RayeeArc AI Agent</span>
            <span className="rounded-md bg-[#b86b68]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#b86b68]">
              Cmd+K
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup drawer"
            className="rounded-lg p-1.5 opacity-70 transition-opacity hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 px-4 pt-3">
          {AGENT_QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isStreaming}
              onClick={() => void submitPrompt(prompt)}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors disabled:opacity-50 ${
                isDark
                  ? 'border-[#3a3330] bg-[#282320] text-[#dfd5cd] hover:bg-[#332c29]'
                  : 'border-[#ddd4cb] bg-[#f4efe9] text-[#4d4340] hover:bg-[#ebe3da]'
              }`}
            >
              <Sparkles className="h-3 w-3 text-[#d39655]" />
              {prompt}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {messages.length === 0 && (
            <p
              className={`text-xs leading-relaxed ${
                isDark ? 'text-[#8c817b]' : 'text-[#827772]'
              }`}
            >
              Tanyakan progres kerjaan aktif, minta rangkuman parent context, atau
              parkirkan ide baru tanpa mengganggu fokus saat ini.
            </p>
          )}

          {messages.map((m) => {
            const textContent = m.parts
              .filter((p) => p.type === 'text')
              .map((p) => p.text)
              .join('');

            if (!textContent) return null;

            const isUser = m.role === 'user';
            return (
              <div
                key={m.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    isUser
                      ? isDark
                        ? 'whitespace-pre-wrap bg-[#f5f0eb] text-[#1c1918]'
                        : 'whitespace-pre-wrap bg-[#281c1d] text-[#fffcfa]'
                      : isDark
                        ? 'bg-[#2a2421] text-[#eee7e0]'
                        : 'bg-[#efe8e0] text-[#281c1d]'
                  }`}
                >
                  {isUser ? (
                    textContent
                  ) : (
                    <Markdown
                      components={{
                        p: ({ children }) => (
                          <p className="mb-2 last:mb-0">{children}</p>
                        ),
                        ul: ({ children }) => (
                          <ul className="mb-2 list-disc space-y-1 pl-4 last:mb-0">
                            {children}
                          </ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="mb-2 list-decimal space-y-1 pl-4 last:mb-0">
                            {children}
                          </ol>
                        ),
                        li: ({ children }) => (
                          <li className="leading-relaxed">{children}</li>
                        ),
                        strong: ({ children }) => (
                          <strong className="font-semibold">{children}</strong>
                        ),
                        h1: ({ children }) => (
                          <h1 className="mb-1.5 text-sm font-semibold">
                            {children}
                          </h1>
                        ),
                        h2: ({ children }) => (
                          <h2 className="mb-1.5 text-xs font-semibold uppercase tracking-wide opacity-80">
                            {children}
                          </h2>
                        ),
                        h3: ({ children }) => (
                          <h3 className="mb-1 text-xs font-semibold">
                            {children}
                          </h3>
                        ),
                        code: ({ children }) => (
                          <code
                            className={`rounded px-1 py-0.5 font-mono text-[11px] ${
                              isDark ? 'bg-[#1c1918]' : 'bg-[#e3dad0]'
                            }`}
                          >
                            {children}
                          </code>
                        ),
                      }}
                    >
                      {textContent}
                    </Markdown>
                  )}
                </div>
              </div>
            );
          })}

          {isStreaming && (
            <div className="flex items-center gap-1.5 text-xs opacity-70">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Sedang berpikir...
            </div>
          )}

          {error && (
            <p className="rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-500">
              {error.message}
            </p>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className={`flex items-center gap-2 border-t p-3 ${
            isDark ? 'border-[#332d2a]' : 'border-[#e7dfd7]'
          }`}
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ketik perintah ke AI Agent..."
            disabled={isStreaming}
            className={`min-w-0 flex-1 rounded-xl border px-3 py-2 text-xs outline-none ${
              isDark
                ? 'border-[#3a3330] bg-[#25211f] text-[#f5f0eb] placeholder:text-[#8c817b]'
                : 'border-[#ddd4cb] bg-white text-[#281c1d] placeholder:text-[#8a7f7a]'
            }`}
          />
          <button
            type="submit"
            disabled={isStreaming || !input.trim()}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#b86b68] text-white transition-opacity hover:opacity-90 disabled:opacity-45"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
