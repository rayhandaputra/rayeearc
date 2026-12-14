import type { DeadlineRow } from '../types';

type DeadlineListProps = {
  title: string;
  badge: string;
  rows: DeadlineRow[];
};

const TONE_CLASS: Record<DeadlineRow['tone'], string> = {
  late: 'rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-medium text-rose-300',
  today: 'rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-300',
  soon: 'rounded bg-neutral/10 px-1.5 py-0.5 text-[10px] font-medium text-slate-300',
};

export function DeadlineList({ title, badge, rows }: DeadlineListProps) {
  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-3.5 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <div className="flex items-center justify-between gap-2 border-b border-line/10 pb-2">
        <span className="text-xs font-medium text-slate-200">{title}</span>
        <span className="rounded-full border border-line/15 px-2 py-0.5 font-mono text-[10px] text-slate-400">
          {badge}
        </span>
      </div>

      <ul className="mt-2 space-y-0.5">
        {rows.map((row) => (
          <li
            key={row.title}
            className="flex items-center justify-between gap-2 rounded-md px-1 py-1.5 text-xs transition-colors hover:bg-neutral/[0.04]"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span className="shrink-0 font-mono text-[10px] text-slate-500">{row.period}</span>
              <span className="truncate text-slate-300">{row.title}</span>
            </div>
            <span className={`shrink-0 ${TONE_CLASS[row.tone]}`}>{row.badge}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
