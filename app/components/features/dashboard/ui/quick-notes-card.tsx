import { useState } from 'react';
import { Archive, Pin } from 'lucide-react';
import type { QuickNote } from '../types';

type QuickNotesCardProps = {
  title: string;
  notes: QuickNote[];
};

const TAG_CLASS: Record<string, string> = {
  portofolio: 'rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-medium text-cyan-300',
  rencana: 'rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-medium text-violet-300',
  lainnya: 'rounded bg-neutral/10 px-1.5 py-0.5 text-[10px] font-medium text-slate-300',
};

export function QuickNotesCard({ title, notes: initialNotes }: QuickNotesCardProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [draft, setDraft] = useState('');

  const addNote = () => {
    if (!draft.trim()) return;
    setNotes((prev) => [
      { id: `n${Date.now()}`, text: draft.trim(), tag: 'lainnya', pinned: false },
      ...prev,
    ]);
    setDraft('');
  };

  const togglePin = (id: string) =>
    setNotes((prev) => {
      const target = prev.find((note) => note.id === id);
      if (!target) return prev;
      const rest = prev.filter((note) => note.id !== id);
      return target.pinned
        ? [...rest, { ...target, pinned: false }]
        : [{ ...target, pinned: true }, ...rest];
    });

  const archive = (id: string) => setNotes((prev) => prev.filter((note) => note.id !== id));

  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-4 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <p className="text-[11px] font-medium text-slate-400">{title}</p>

      <input
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') addNote();
        }}
        placeholder="Tulis ide cepat..."
        className="mt-2 w-full rounded-full border border-line/15 bg-well/35 px-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
      />

      <ul className="scroll-hud mt-2 max-h-40 space-y-1 overflow-y-auto">
        {notes.map((note) => (
          <li
            key={note.id}
            className="flex items-center justify-between gap-2 rounded-md px-1 py-1.5 text-xs transition-colors hover:bg-neutral/[0.04]"
          >
            <div className="flex min-w-0 items-center gap-2">
              {note.pinned ? <Pin className="h-3 w-3 shrink-0 text-cyan-300" /> : null}
              <span className={note.pinned ? 'truncate text-slate-200' : 'truncate text-slate-300'}>
                {note.text}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <span className={TAG_CLASS[note.tag] ?? TAG_CLASS.lainnya}>{note.tag}</span>
              <button
                type="button"
                aria-label="Sematkan catatan"
                onClick={() => togglePin(note.id)}
                className={
                  note.pinned
                    ? 'rounded-md p-1 text-cyan-300 hover:bg-neutral/10'
                    : 'rounded-md p-1 text-slate-500 hover:bg-neutral/10 hover:text-slate-300'
                }
              >
                <Pin className="h-3 w-3" />
              </button>
              <button
                type="button"
                aria-label="Arsipkan catatan"
                onClick={() => archive(note.id)}
                className="rounded-md p-1 text-slate-500 hover:bg-neutral/10 hover:text-slate-300"
              >
                <Archive className="h-3 w-3" />
              </button>
            </div>
          </li>
        ))}
        {notes.length === 0 ? (
          <li className="px-1 py-3 text-center text-[11px] text-slate-500">Belum ada catatan.</li>
        ) : null}
      </ul>
    </div>
  );
}
