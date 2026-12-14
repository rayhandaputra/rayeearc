import type { CategorySlice, TopSpend } from '../types';

type CategoryDonutProps = {
  title: string;
  slices: CategorySlice[];
  centerLabel: string;
  centerValue: string;
  topSpends: TopSpend[];
};

const RADIUS = 15.9155; // circumference = 100, dasharray math stays simple

export function CategoryDonut({
  title,
  slices,
  centerLabel,
  centerValue,
  topSpends,
}: CategoryDonutProps) {
  let offset = 25; // start at 12 o'clock

  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-4 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <p className="text-[11px] font-medium text-slate-400">{title}</p>

      <div className="mt-3 flex items-center gap-4">
        <svg viewBox="0 0 42 42" className="h-28 w-28 shrink-0 -rotate-0">
          <circle
            cx="21"
            cy="21"
            r={RADIUS}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="5"
          />
          {slices.map((slice) => {
            const dashOffset = offset;
            offset -= slice.percent;
            return (
              <circle
                key={slice.label}
                cx="21"
                cy="21"
                r={RADIUS}
                fill="none"
                stroke={slice.color}
                strokeWidth="5"
                strokeDasharray={`${slice.percent} ${100 - slice.percent}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
              />
            );
          })}
          <text
            x="21"
            y="19.5"
            textAnchor="middle"
            className="fill-slate-400"
            style={{ fontSize: '3.2px' }}
          >
            {centerLabel}
          </text>
          <text
            x="21"
            y="25"
            textAnchor="middle"
            className="fill-white font-semibold"
            style={{ fontSize: '4px' }}
          >
            {centerValue}
          </text>
        </svg>

        <div className="grid flex-1 grid-cols-2 gap-x-3 gap-y-1.5">
          {slices.map((slice) => (
            <div key={slice.label} className="flex items-center gap-1.5 text-[10px]">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: slice.color }}
              />
              <span className="truncate text-slate-300">{slice.label}</span>
              <span className="ml-auto shrink-0 font-mono text-slate-500">{slice.percent}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 border-t border-line/10 pt-2.5">
        <p className="text-[10px] font-medium text-slate-400">3 pengeluaran terbesar</p>
        <ul className="mt-1.5 space-y-1">
          {topSpends.map((spend) => (
            <li key={spend.label} className="flex items-center justify-between gap-2 text-[11px]">
              <span className="truncate text-slate-300">{spend.label}</span>
              <span className="shrink-0 font-mono text-slate-400">{spend.amount}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
