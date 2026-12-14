import type { ProjectRow } from '../types';

type ProjectProgressProps = {
  title: string;
  rows: ProjectRow[];
};

export function ProjectProgress({ title, rows }: ProjectProgressProps) {
  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-3.5 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <p className="border-b border-line/10 pb-2 text-xs font-medium text-slate-200">{title}</p>

      <ul className="mt-2.5 space-y-2.5">
        {rows.map((row) => {
          const percent = row.total === 0 ? 0 : Math.round((row.done / row.total) * 100);
          const complete = row.done >= row.total;
          return (
            <li key={row.name}>
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="truncate text-slate-300">{row.name}</span>
                <span className="shrink-0 font-mono text-[10px] text-slate-500">
                  {row.done}/{row.total} tugas
                </span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-neutral/10">
                <div
                  className={
                    complete ? 'h-full rounded-full bg-emerald-400/80' : 'h-full rounded-full bg-cyan-400/70'
                  }
                  style={{ width: `${Math.min(100, percent)}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
