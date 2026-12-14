import type { WeekFlow } from '../types';

type CashflowChartProps = {
  title: string;
  weeks: WeekFlow[];
};

const MASUK_COLOR = '#22d3ee';
const KELUAR_COLOR = '#94a3b8';

export function CashflowChart({ title, weeks }: CashflowChartProps) {
  const max = Math.max(...weeks.flatMap((w) => [w.masuk, w.keluar]), 1);

  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-4 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-medium text-slate-400">{title}</p>
        <div className="flex items-center gap-3 text-[9px] text-slate-400">
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: MASUK_COLOR }} />
            Pemasukan
          </span>
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: KELUAR_COLOR }} />
            Pengeluaran
          </span>
        </div>
      </div>

      <div className="mt-4 flex h-28 items-end justify-around gap-3 border-b border-line/10 px-1 pb-0">
        {weeks.map((week) => (
          <div key={week.label} className="flex h-full flex-1 items-end justify-center gap-1.5">
            <div
              className="w-2.5 rounded-t-md"
              style={{
                height: `${Math.max(8, Math.round((week.masuk / max) * 100))}%`,
                background: `linear-gradient(to top, ${MASUK_COLOR}44, ${MASUK_COLOR})`,
              }}
            />
            <div
              className="w-2.5 rounded-t-md"
              style={{
                height: `${Math.max(8, Math.round((week.keluar / max) * 100))}%`,
                background: `linear-gradient(to top, ${KELUAR_COLOR}33, ${KELUAR_COLOR})`,
              }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-around px-1">
        {weeks.map((week) => (
          <span key={week.label} className="flex-1 text-center font-mono text-[9px] text-slate-500">
            {week.label}
          </span>
        ))}
      </div>
    </div>
  );
}
