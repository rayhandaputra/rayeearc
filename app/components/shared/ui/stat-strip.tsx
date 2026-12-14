import { TrendingDown, TrendingUp } from 'lucide-react';
import type { StatStripCard } from '~/components/shared/types';

type StatStripProps = {
  cards: StatStripCard[];
  columns?: '3' | '4';
};

const COLS_CLASS: Record<'3' | '4', string> = {
  '3': 'sm:grid-cols-2 xl:grid-cols-3',
  '4': 'sm:grid-cols-2 xl:grid-cols-4',
};

export function StatStrip({ cards, columns = '3' }: StatStripProps) {
  return (
    <div className={`grid grid-cols-1 gap-3 ${COLS_CLASS[columns]}`}>
      {cards.map((card) => (
        <div
          key={card.label}
          className={
            card.highlight
              ? 'rounded-xl border border-cyan-400/40 bg-cyan-500/10 p-4 backdrop-blur-md shadow-[0_0_20px_rgba(34,211,238,0.15)]'
              : 'rounded-xl border border-line/15 bg-neutral/[0.04] p-4 backdrop-blur-md'
          }
        >
          <p className="text-[11px] font-medium text-slate-400">{card.label}</p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-slate-100 tabular-nums">
            {card.value}
          </p>

          {card.note ? (
            <p className="mt-1.5 flex items-center gap-1 text-[10px] text-slate-400">
              {card.trend === 'up' ? (
                <TrendingUp className="h-3 w-3 text-rose-400" />
              ) : card.trend === 'down' ? (
                <TrendingDown className="h-3 w-3 text-emerald-400" />
              ) : null}
              {card.note}
            </p>
          ) : null}

          {typeof card.progress === 'number' ? (
            <div className="mt-2 h-1 rounded-full bg-neutral/10">
              <div
                className="h-full rounded-full bg-cyan-400/80"
                style={{ width: `${Math.min(100, Math.max(0, card.progress))}%` }}
              />
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}
