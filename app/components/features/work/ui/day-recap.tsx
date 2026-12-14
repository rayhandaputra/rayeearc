import { ClipboardCopy } from 'lucide-react';
import type { RecapRow } from '../types';

type DayRecapProps = {
  title: string;
  formatLabel: string;
  rows: RecapRow[];
  actionLabel: string;
};

export function DayRecap({ title, formatLabel, rows, actionLabel }: DayRecapProps) {
  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-3.5 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <div className="flex items-center justify-between gap-2 border-b border-line/10 pb-2">
        <span className="text-xs font-medium text-slate-200">{title}</span>
        <button
          type="button"
          className="flex items-center gap-1 text-[10px] text-slate-400 transition-colors hover:text-slate-200"
        >
          {formatLabel}
          <span className="text-slate-500">▾</span>
        </button>
      </div>

      <ul className="mt-2 space-y-1">
        {rows.map((row) => (
          <li key={`${row.label}-${row.text}`} className="rounded-md px-1 py-1 text-xs">
            <span className="font-medium text-slate-400">{row.label}: </span>
            <span className="text-slate-300">{row.text}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-line/15 py-1.5 text-[11px] text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
      >
        <ClipboardCopy className="h-3 w-3" />
        {actionLabel}
      </button>
    </div>
  );
}
