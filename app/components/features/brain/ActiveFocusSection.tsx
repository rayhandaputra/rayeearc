import { useState, type KeyboardEvent } from 'react';
import { Check, Clock, Compass, PauseCircle, Pencil } from 'lucide-react';
import type { BrainItem, ItemStatus } from '~/modules/brain/constant';

interface ActiveFocusSectionProps {
  items: BrainItem[];
  isDark: boolean;
  busyId: string | null;
  onChangeStatus: (id: string, status: ItemStatus) => Promise<void>;
  onUpdateNextMicroStep: (
    id: string,
    nextMicroStep: string | null,
  ) => Promise<void>;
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
  isDark,
  busyId,
  onChangeStatus,
  onUpdateNextMicroStep,
}: ActiveFocusSectionProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftStep, setDraftStep] = useState('');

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
                    <h3 className="text-sm font-semibold leading-snug">
                      {item.title}
                    </h3>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${
                        isDark
                          ? 'bg-[#332c29] text-[#d9cfc7]'
                          : 'bg-[#efe8e0] text-[#5e5450]'
                      }`}
                    >
                      {item.type}
                    </span>
                  </div>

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
