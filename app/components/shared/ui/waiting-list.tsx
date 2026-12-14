import type { WaitingRow } from '~/components/shared/types';

type WaitingListProps = {
  title: string;
  rows: WaitingRow[];
};

export function WaitingList({ title, rows }: WaitingListProps) {
  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-3.5 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <p className="border-b border-line/10 pb-2 text-xs font-medium text-slate-200">{title}</p>

      <ul className="mt-2 space-y-0.5">
        {rows.map((row) => (
          <li
            key={row.title}
            className="flex items-center justify-between gap-2 rounded-md px-1 py-1.5 text-xs transition-colors hover:bg-neutral/[0.04]"
          >
            <span className="min-w-0 truncate text-slate-300">{row.title}</span>
            <span className="shrink-0 text-[10px] text-slate-500">{row.who}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
