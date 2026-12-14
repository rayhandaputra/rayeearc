import type { BudgetItem } from '../types';

type BudgetBarsProps = {
  title: string;
  items: BudgetItem[];
};

export function BudgetBars({ title, items }: BudgetBarsProps) {
  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-4 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <p className="text-[11px] font-medium text-slate-400">{title}</p>

      <ul className="mt-3 space-y-3">
        {items.map((item) => {
          const tight = item.percent >= 80 || Boolean(item.warning);
          return (
            <li key={item.label}>
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="truncate text-slate-300">{item.label}</span>
                <span
                  className={
                    tight
                      ? 'shrink-0 font-mono text-[10px] text-amber-300'
                      : 'shrink-0 font-mono text-[10px] text-slate-500'
                  }
                >
                  {item.percent}%{item.warning ? ` · ${item.warning}` : ''}
                </span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-neutral/10">
                <div
                  className={
                    tight
                      ? 'h-full rounded-full bg-amber-400/80'
                      : 'h-full rounded-full bg-cyan-400/70'
                  }
                  style={{ width: `${Math.min(100, Math.max(0, item.percent))}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
