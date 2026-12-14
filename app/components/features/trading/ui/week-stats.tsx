import type { WeekStat } from '../types';

type WeekStatsProps = {
  title: string;
  stats: WeekStat[];
  bars: number[];
};

export function WeekStats({ title, stats, bars }: WeekStatsProps) {
  const max = Math.max(...bars, 1);

  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-3.5 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <p className="text-xs font-medium text-slate-200">{title}</p>

      <div className="mt-3 grid grid-cols-4 gap-2">
        {stats.map((stat) => (
          <div key={stat.label}>
            <p className="text-[9px] leading-tight text-slate-500">{stat.label}</p>
            <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-100">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-3 flex h-10 items-end gap-1.5 border-b border-line/10 pb-0">
        {bars.map((bar, idx) => (
          <div
            key={idx}
            className="flex-1 rounded-t-sm bg-cyan-400/60"
            style={{ height: `${Math.max(15, Math.round((bar / max) * 100))}%` }}
          />
        ))}
      </div>
    </div>
  );
}
