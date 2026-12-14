import type { ProgressRow } from '~/components/core/types';

type ProgressListProps = {
  title: string;
  rows: ProgressRow[];
  footnote?: string;
  actionLabel?: string;
};

export function ProgressList({ title, rows, footnote, actionLabel }: ProgressListProps) {
  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-3.5 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <p className="border-b border-line/10 pb-2 text-xs font-medium text-slate-200">{title}</p>

      <ul className="mt-2.5 space-y-2.5">
        {rows.map((row) => (
          <li key={row.label}>
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="truncate text-slate-300">{row.label}</span>
              <span className="shrink-0 font-mono text-[10px] text-slate-500">{row.right}</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-neutral/10">
              <div
                className="h-full rounded-full bg-cyan-400/70"
                style={{ width: `${Math.min(100, Math.max(0, row.percent))}%` }}
              />
            </div>
          </li>
        ))}
      </ul>

      {footnote || actionLabel ? (
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/10 pt-2">
          <span className="truncate text-[10px] text-slate-500">{footnote}</span>
          {actionLabel ? (
            <button
              type="button"
              className="shrink-0 rounded-md border border-line/15 px-2 py-1 text-[10px] text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
            >
              {actionLabel}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
