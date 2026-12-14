import type { FocusDay } from '../types';

type FocusWeekProps = {
  title: string;
  days: FocusDay[];
};

export function FocusWeek({ title, days }: FocusWeekProps) {
  const max = Math.max(...days.map((day) => day.minutes), 1);
  const total = days.reduce((acc, day) => acc + day.minutes, 0);

  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-3.5 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <div className="flex items-center justify-between gap-2 border-b border-line/10 pb-2">
        <span className="text-xs font-medium text-slate-200">{title}</span>
        <span className="font-mono text-[10px] text-slate-500">{total} menit</span>
      </div>

      <div className="mt-3 flex h-16 items-end gap-1.5">
        {days.map((day) => (
          <div key={day.label} className="flex flex-1 flex-col items-center gap-1">
            <div
              title={`${day.label} · ${day.minutes} menit`}
              className={
                day.minutes === 0
                  ? 'w-full rounded-t-sm border border-dashed border-line/15 bg-transparent'
                  : 'w-full rounded-t-sm bg-cyan-400/60'
              }
              style={{
                height: `${day.minutes === 0 ? 4 : Math.max(12, Math.round((day.minutes / max) * 100))}%`,
              }}
            />
            <span className="font-mono text-[9px] text-slate-500">{day.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
