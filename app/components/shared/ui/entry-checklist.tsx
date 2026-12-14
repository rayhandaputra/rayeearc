import { Check, Plus } from 'lucide-react';
import type { ChecklistRow } from '~/components/shared/types';

type EntryChecklistProps = {
  title: string;
  subtitle?: string;
  items: ChecklistRow[];
  addLabel?: string;
};

export function EntryChecklist({ title, subtitle, items, addLabel }: EntryChecklistProps) {
  const done = items.filter((item) => item.checked).length;

  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-3.5 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <div className="flex items-center justify-between gap-2 border-b border-line/10 pb-2">
        <div className="min-w-0">
          <span className="block truncate text-xs font-medium text-slate-200">{title}</span>
          {subtitle ? (
            <span className="block truncate text-[10px] text-slate-500">{subtitle}</span>
          ) : null}
        </div>
        <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
          {done}/{items.length}
        </span>
      </div>

      <ul className="mt-2 space-y-0.5">
        {items.map((item) => (
          <li
            key={item.text}
            className="flex items-center gap-2.5 rounded-md px-1 py-1.5 text-xs transition-colors hover:bg-neutral/[0.04]"
          >
            <span
              className={
                item.checked
                  ? 'flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[4px] border border-cyan-400/60 bg-cyan-500/25 text-cyan-300'
                  : 'flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[4px] border border-line/25 bg-neutral/[0.04]'
              }
            >
              {item.checked ? <Check className="h-2.5 w-2.5" /> : null}
            </span>
            <span className={item.checked ? 'truncate text-slate-300' : 'truncate text-slate-400'}>
              {item.text}
            </span>
          </li>
        ))}
      </ul>

      {addLabel ? (
        <button
          type="button"
          className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-line/20 py-1.5 text-[10px] text-slate-400 transition-colors hover:border-cyan-400/40 hover:text-cyan-200"
        >
          <Plus className="h-3 w-3" />
          {addLabel}
        </button>
      ) : null}
    </div>
  );
}
