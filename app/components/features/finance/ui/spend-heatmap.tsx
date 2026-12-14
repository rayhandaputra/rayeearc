import type { CalendarMonth } from '~/components/shared/types';

type SpendHeatmapProps = {
  title: string;
  month: CalendarMonth;
  amounts: number[];
};

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export function SpendHeatmap({ title, month, amounts }: SpendHeatmapProps) {
  // firstWeekday is Sunday-based (see CalendarCard); shift to Monday-start grid
  const blanks = (month.firstWeekday + 6) % 7;
  const max = Math.max(...amounts, 1);

  const cells: (number | null)[] = [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: month.days }, (_, i) => i + 1),
  ];

  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-4 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-medium text-slate-400">{title}</p>
        <span className="flex items-center gap-1 text-[9px] text-slate-500">
          gelap = boros
          <span
            className="h-2 w-2 rounded-[3px]"
            style={{ backgroundColor: 'rgba(34,211,238,0.9)' }}
          />
          <span
            className="h-2 w-2 rounded-[3px]"
            style={{ backgroundColor: 'rgba(34,211,238,0.4)' }}
          />
          <span
            className="h-2 w-2 rounded-[3px] border border-line/15"
            style={{ backgroundColor: 'rgba(34,211,238,0.08)' }}
          />
        </span>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((day) => (
          <span key={day} className="text-[9px] font-medium text-slate-500">
            {day}
          </span>
        ))}
        {cells.map((day, idx) => {
          if (day === null) return <span key={`blank-${idx}`} />;
          const amount = amounts[day - 1] ?? 0;
          const intensity = amount === 0 ? 0 : 0.12 + 0.78 * (amount / max);
          return (
            <span
              key={day}
              title={`${day} ${month.label.split(' ')[0]} · Rp ${amount.toLocaleString('id-ID')}`}
              className={
                day === month.today
                  ? 'mx-auto flex h-5 w-5 items-center justify-center rounded-[4px] ring-1 ring-cyan-300/70'
                  : 'mx-auto flex h-5 w-5 items-center justify-center rounded-[4px]'
              }
              style={{ backgroundColor: `rgba(34,211,238,${intensity})` }}
            >
              <span className="font-mono text-[8px] text-slate-300/90">{day}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
