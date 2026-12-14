import type { BarItem } from '../types';

type PillBarChartProps = {
  items: BarItem[];
  maxLabel?: string;
  midLabel?: string;
};

export function PillBarChart({ items, maxLabel = '4M', midLabel = '2M' }: PillBarChartProps) {
  const maxValue = Math.max(...items.map((i) => i.value), 1);

  return (
    <div className="space-y-4">
      <div className="relative flex h-44 items-end gap-3 rounded-xl border border-line/10 bg-neutral/[0.02] px-4 pb-3 pt-5">
        {/* Y-Axis labels */}
        <div className="flex h-full flex-col justify-between pr-2 font-mono text-[10px] text-slate-500">
          <span>{maxLabel}</span>
          <span>{midLabel}</span>
          <span>0</span>
        </div>

        {/* Bars */}
        <div className="relative flex flex-1 h-full items-end justify-between gap-2.5 border-l border-b border-line/10 pl-3 pb-1">
          {items.map((item) => {
            const pct = Math.max(18, Math.round((item.value / maxValue) * 100));
            return (
              <div key={item.label} className="flex flex-1 flex-col items-center justify-end h-full">
                <div
                  className="relative w-3.5 sm:w-4 rounded-full transition-all"
                  style={{
                    height: `${pct}%`,
                    background: `linear-gradient(to top, ${item.color}33, ${item.color})`,
                  }}
                >
                  <span
                    className="absolute -top-1 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-line bg-card"
                    style={{ boxShadow: `0 0 8px ${item.color}` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <ul className="space-y-1.5 text-[11px] text-slate-300">
        {items.map((item) => (
          <li key={item.label} className="flex items-center gap-2 truncate">
            <span
              className="h-2 w-2 rounded-full shrink-0 border border-line/80"
              style={{ backgroundColor: item.color }}
            />
            <span className="truncate text-slate-300">{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
