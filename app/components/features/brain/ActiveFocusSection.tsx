import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { Link } from 'react-router';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Compass,
  PauseCircle,
  Pencil,
} from 'lucide-react';
import type { BrainItem, ItemStatus } from '~/modules/brain/constant';
import { readNotebookMetadata } from '~/modules/brain/notebook-sync';

interface ActiveFocusSectionProps {
  items: BrainItem[];
  childrenByParentId: Record<string, BrainItem[]>;
  isDark: boolean;
  busyId: string | null;
  onChangeStatus: (id: string, status: ItemStatus) => Promise<void>;
  onUpdateNextMicroStep: (
    id: string,
    nextMicroStep: string | null,
  ) => Promise<void>;
  onLogProgress: (
    item: BrainItem,
    statement?: string,
    nextPercent?: number,
  ) => Promise<void>;
  onToggleChildDone: (child: BrainItem, parent: BrainItem) => Promise<void>;
}

function formatTouchedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ActiveFocusSection({
  items,
  childrenByParentId,
  isDark,
  busyId,
  onChangeStatus,
  onUpdateNextMicroStep,
  onLogProgress,
  onToggleChildDone,
}: ActiveFocusSectionProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftStep, setDraftStep] = useState('');
  const [logDrafts, setLogDrafts] = useState<Record<string, string>>({});

  const startEdit = (item: BrainItem) => {
    setEditingId(item.id);
    setDraftStep(item.nextMicroStep ?? '');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraftStep('');
  };

  const commitEdit = async (item: BrainItem) => {
    if (editingId !== item.id) return;
    const trimmed = draftStep.trim();
    const nextVal = trimmed.length > 0 ? trimmed : null;
    setEditingId(null);

    if (nextVal === (item.nextMicroStep ?? null)) return;
    await onUpdateNextMicroStep(item.id, nextVal);
  };

  const handleKeyDown = (
    e: KeyboardEvent<HTMLInputElement>,
    item: BrainItem,
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      void commitEdit(item);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelEdit();
    }
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-[#b86b68]" />
          <h2 className="text-sm font-semibold tracking-tight">Active Focus</h2>
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
              isDark ? 'bg-[#2e2825] text-[#c7bdb6]' : 'bg-[#ece5dd] text-[#5e5450]'
            }`}
          >
            {items.length}
          </span>
        </div>
      </div>

      {items.length === 0 ? (
        <div
          className={`rounded-2xl border border-dashed p-6 text-center text-xs ${
            isDark
              ? 'border-[#352f2c] text-[#8c817b]'
              : 'border-[#d6cdc4] text-[#7a706b]'
          }`}
        >
          Belum ada item di Active Focus. Pilih item dari Inbox lalu klik{' '}
          <span className="font-medium">Focus</span>.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((item) => {
            const isBusy = busyId === item.id;
            const isEditing = editingId === item.id;
            const notebookMeta = readNotebookMetadata(item);
            const children = childrenByParentId[item.id] ?? [];
            const notebookHref = notebookMeta
              ? notebookMeta.notebookPageId
                ? `/glow/notebook?pageId=${encodeURIComponent(notebookMeta.notebookPageId)}`
                : `/glow/notebook?category=${encodeURIComponent(notebookMeta.notebookCategory)}`
              : null;

            const handleLogSubmit = async (e: FormEvent) => {
              e.preventDefault();
              const text = (logDrafts[item.id] ?? '').trim();
              if (!text || isBusy) return;
              setLogDrafts((prev) => ({ ...prev, [item.id]: '' }));
              await onLogProgress(item, text);
            };

            return (
              <article
                key={item.id}
                className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 transition-colors ${
                  isDark
                    ? 'border-[#342e2b] bg-[#25211f]'
                    : 'border-[#e2dad2] bg-[#fbf9f6]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold leading-snug">
                        {item.title}
                      </h3>
                      {notebookHref && (
                        <Link
                          to={notebookHref}
                          className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium hover:underline"
                          style={{ color: 'var(--pal-cyan-500)' }}
                        >
                          <BookOpen className="h-3 w-3" />
                          <span>Buka di Notebook →</span>
                        </Link>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {notebookMeta && (
                        <span
                          className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                          style={{
                            backgroundColor: 'var(--kn-amber-soft)',
                            color: 'var(--kn-amber-text)',
                          }}
                        >
                          {notebookMeta.progressPercent}%
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${
                          isDark
                            ? 'bg-[#332c29] text-[#d9cfc7]'
                            : 'bg-[#efe8e0] text-[#5e5450]'
                        }`}
                      >
                        {item.type}
                      </span>
                    </div>
                  </div>

                  {notebookMeta && (
                    <div className="space-y-2 pt-0.5">
                      <div
                        className="h-1.5 w-full overflow-hidden rounded-full"
                        style={{
                          backgroundColor: isDark
                            ? 'var(--pal-slate-700)'
                            : 'var(--glow-border-subtle)',
                        }}
                      >
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${notebookMeta.progressPercent}%`,
                            backgroundColor: 'var(--pal-cyan-500)',
                          }}
                        />
                      </div>

                      {children.length > 0 && (
                        <ul className="space-y-1">
                          {children.map((child) => {
                            const childDone = child.status === 'done';
                            const childMeta = readNotebookMetadata(child);
                            return (
                              <li
                                key={child.id}
                                className="flex items-center justify-between gap-2 text-xs"
                              >
                                <button
                                  type="button"
                                  disabled={busyId === child.id}
                                  onClick={() => void onToggleChildDone(child, item)}
                                  className="inline-flex min-w-0 items-center gap-1.5 text-left transition-opacity hover:opacity-80 disabled:opacity-50"
                                >
                                  {childDone ? (
                                    <CheckCircle2
                                      className="h-3.5 w-3.5 shrink-0"
                                      style={{ color: 'var(--pal-cyan-500)' }}
                                    />
                                  ) : (
                                    <Circle
                                      className="h-3.5 w-3.5 shrink-0"
                                      style={{ color: 'var(--pal-slate-400)' }}
                                    />
                                  )}
                                  <span
                                    className={`truncate ${
                                      childDone ? 'line-through opacity-60' : ''
                                    }`}
                                  >
                                    {child.title}
                                  </span>
                                </button>
                                {childMeta?.notebookPageId && (
                                  <Link
                                    to={`/glow/notebook?pageId=${encodeURIComponent(childMeta.notebookPageId)}`}
                                    className="shrink-0 text-[10px] opacity-65 hover:underline"
                                  >
                                    Buka
                                  </Link>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      )}

                      <form
                        onSubmit={(e) => void handleLogSubmit(e)}
                        className="flex gap-1.5 pt-1"
                      >
                        <input
                          type="text"
                          value={logDrafts[item.id] ?? ''}
                          disabled={isBusy}
                          onChange={(e) =>
                            setLogDrafts((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          placeholder="Catat progress terakhir..."
                          className="min-w-0 flex-1 rounded-lg border px-2 py-1 text-[11px] outline-none"
                          style={{
                            borderColor: isDark
                              ? 'var(--pal-slate-700)'
                              : 'var(--glow-border)',
                            backgroundColor: isDark
                              ? 'var(--pal-surface)'
                              : 'var(--glow-well)',
                            color: isDark
                              ? 'var(--pal-foreground)'
                              : 'var(--glow-text)',
                          }}
                        />
                        <button
                          type="submit"
                          disabled={isBusy || !(logDrafts[item.id] ?? '').trim()}
                          className="rounded-lg px-2.5 py-1 text-[11px] font-medium transition-opacity hover:opacity-90 disabled:opacity-45"
                          style={{
                            backgroundColor: isDark
                              ? 'var(--pal-cyan-500)'
                              : 'var(--glow-ink)',
                            color: isDark
                              ? 'var(--pal-slate-900)'
                              : 'var(--glow-on-ink)',
                          }}
                        >
                          Log
                        </button>
                      </form>
                    </div>
                  )}

                  {isEditing ? (
                    <input
                      type="text"
                      autoFocus
                      value={draftStep}
                      disabled={isBusy}
                      onChange={(e) => setDraftStep(e.target.value)}
                      onBlur={() => void commitEdit(item)}
                      onKeyDown={(e) => handleKeyDown(e, item)}
                      placeholder="Langkah mikro berikutnya... (Enter untuk simpan)"
                      className={`w-full rounded-xl border px-2.5 py-1.5 text-xs outline-none ${
                        isDark
                          ? 'border-[#4a413d] bg-[#1d1a18] text-[#f5f0eb] placeholder:text-[#8c817b]'
                          : 'border-[#d3c8bd] bg-white text-[#281c1d] placeholder:text-[#8a7f7a]'
                      }`}
                    />
                  ) : item.nextMicroStep ? (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => startEdit(item)}
                      title="Klik untuk edit langkah berikutnya"
                      className={`group flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors ${
                        isDark
                          ? 'bg-[#1d1a18] text-[#cfc5bd] hover:bg-[#2a2421]'
                          : 'bg-[#f3ede6] text-[#4e4542] hover:bg-[#ebe3da]'
                      }`}
                    >
                      <span className="truncate">
                        Next: {item.nextMicroStep}
                      </span>
                      <Pencil className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-70" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => startEdit(item)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
                        isDark
                          ? 'text-[#9e928b] hover:bg-[#2f2926] hover:text-[#dfd5cd]'
                          : 'text-[#827772] hover:bg-[#efe8e0] hover:text-[#281c1d]'
                      }`}
                    >
                      + Langkah berikutnya...
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] ${
                      isDark ? 'text-[#8c817b]' : 'text-[#827772]'
                    }`}
                  >
                    <Clock className="h-3 w-3" />
                    {formatTouchedAt(item.lastTouchedAt)}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onChangeStatus(item.id, 'done')}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#5e6b58] px-2.5 py-1 text-[11px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-45"
                    >
                      <Check className="h-3 w-3" />
                      Done
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => onChangeStatus(item.id, 'parked')}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors disabled:opacity-45 ${
                        isDark
                          ? 'border-[#3d3632] text-[#cfc5bd] hover:bg-[#2f2a27]'
                          : 'border-[#d8cfc6] text-[#5b514d] hover:bg-[#efe9e2]'
                      }`}
                    >
                      <PauseCircle className="h-3 w-3" />
                      Park
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
