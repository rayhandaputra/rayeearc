import { ChevronDown, Eye } from 'lucide-react';
import { Link } from 'react-router';

type TradingToolbarProps = {
  week: string;
  watchlist: string;
  session: string;
  modes: string[];
  backTo?: string;
};

export function TradingToolbar({ week, watchlist, session, modes, backTo }: TradingToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2">
        {backTo ? (
          <Link
            to={backTo}
            className="flex items-center rounded-lg border border-line/15 bg-neutral/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition-colors hover:border-line/30 hover:text-slate-100"
          >
            Overview
          </Link>
        ) : null}
        {[week, watchlist, session].map((label) => (
          <button
            key={label}
            type="button"
            className="flex items-center gap-1.5 rounded-lg border border-line/15 bg-neutral/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition-colors hover:border-line/30"
          >
            {label}
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center rounded-lg border border-line/15 bg-neutral/[0.04] p-0.5 backdrop-blur-md">
          {modes.map((mode, idx) => (
            <button
              key={mode}
              type="button"
              className={
                idx === 0
                  ? 'rounded-md bg-cyan-500/20 px-2.5 py-1 text-[11px] font-medium text-cyan-200'
                  : 'rounded-md px-2.5 py-1 text-[11px] text-slate-400 transition-colors hover:text-slate-200'
              }
            >
              {mode}
            </button>
          ))}
        </div>
        <button
          type="button"
          title="Sembunyikan nominal"
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-line/15 text-slate-400 transition-colors hover:border-line/30 hover:text-slate-100"
        >
          <Eye className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
