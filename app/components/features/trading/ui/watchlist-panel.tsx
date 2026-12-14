import { ChevronDown, Plus, Search, Send, Star, TrendingDown, TrendingUp } from 'lucide-react';
import type { WatchlistItem } from '../types';

type WatchlistPanelProps = {
  tabs: string[];
  filters: string[];
  sortLabel: string;
  searchPlaceholder: string;
  addLabel: string;
  items: WatchlistItem[];
  footerLabel: string;
  submitLabel: string;
};

const TREND_CELL = {
  up: { icon: TrendingUp, class: 'text-emerald-400' },
  down: { icon: TrendingDown, class: 'text-rose-400' },
  flat: { icon: null, class: 'text-slate-400' },
} as const;

const TREND_TEXT = { up: 'Naik', down: 'Turun', flat: 'Sideways' } as const;

export function WatchlistPanel({
  tabs,
  filters,
  sortLabel,
  searchPlaceholder,
  addLabel,
  items,
  footerLabel,
  submitLabel,
}: WatchlistPanelProps) {
  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] shadow-[0_12px_40px_var(--pal-shadow)] backdrop-blur-md">
      {/* Tabs + add */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/10 px-4 py-2.5">
        <div className="flex items-center gap-1">
          {tabs.map((tab, idx) => (
            <button
              key={tab}
              type="button"
              className={
                idx === 0
                  ? 'rounded-md border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-medium text-cyan-200'
                  : 'rounded-md px-2.5 py-1 text-[11px] font-medium text-slate-400 transition-colors hover:bg-neutral/5 hover:text-slate-200'
              }
            >
              {tab}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-md border border-line/15 px-2.5 py-1 text-[11px] text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
        >
          <Plus className="h-3 w-3" />
          {addLabel}
        </button>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2 px-4 py-2.5">
        <div className="relative">
          <input
            type="text"
            placeholder={searchPlaceholder}
            className="w-32 rounded-md border border-line/15 bg-well/35 py-1 pl-2.5 pr-6 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none sm:w-44"
          />
          <Search className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
        </div>
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            className="flex items-center gap-1 rounded-md border border-line/15 px-2 py-1 text-[11px] text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
          >
            {filter}
            <ChevronDown className="h-3 w-3 text-slate-500" />
          </button>
        ))}
        <button
          type="button"
          className="ml-auto flex items-center gap-1 rounded-md border border-line/15 px-2 py-1 text-[11px] text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
        >
          {sortLabel}
          <ChevronDown className="h-3 w-3 text-slate-500" />
        </button>
      </div>

      {/* Table */}
      <div className="scroll-hud max-h-[300px] overflow-y-auto">
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 bg-elevated/95 text-[10px] font-medium text-slate-500 backdrop-blur">
            <tr>
              <th className="w-8 px-4 py-2 font-medium">
                <Star className="h-3 w-3" />
              </th>
              <th className="px-2 py-2 font-medium">Instrumen</th>
              <th className="px-2 py-2 font-medium">Tren pekan</th>
              <th className="px-2 py-2 font-medium">Profil</th>
              <th className="px-2 py-2 font-medium">Level kunci</th>
              <th className="px-2 py-2 font-medium">Skor</th>
              <th className="px-4 py-2 text-right font-medium">BIAS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/[0.05]">
            {items.map((item) => {
              const trend = TREND_CELL[item.trend];
              const TrendIcon = trend.icon;
              return (
                <tr key={item.id} className="transition-colors hover:bg-neutral/[0.03]">
                  <td className="px-4 py-2">
                    <Star
                      className={item.starred ? 'h-3 w-3 fill-amber-300 text-amber-300' : 'h-3 w-3 text-slate-600'}
                    />
                  </td>
                  <td className="px-2 py-2">
                    <p className="text-slate-200">{item.instrument}</p>
                    <p className="text-[10px] text-slate-500">{item.market}</p>
                  </td>
                  <td className="whitespace-nowrap px-2 py-2">
                    <span className={`flex items-center gap-1 text-[11px] ${trend.class}`}>
                      {TrendIcon ? <TrendIcon className="h-3 w-3" /> : <span className="w-3 text-center">−</span>}
                      {TREND_TEXT[item.trend]}
                    </span>
                  </td>
                  <td className="px-2 py-2">
                    <span className="rounded-full border border-line/15 bg-neutral/5 px-2 py-0.5 text-[10px] text-slate-300">
                      {item.profile}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-2 py-2 font-mono text-[10px] text-slate-400">
                    {item.level}
                  </td>
                  <td className="px-2 py-2 font-mono text-[11px] tabular-nums text-slate-300">
                    {item.score}/10
                  </td>
                  <td className="px-4 py-2 text-right">
                    <span
                      className={
                        item.bias === 'Belum'
                          ? 'rounded-full border border-line/15 px-2 py-0.5 text-[10px] text-slate-400'
                          : 'rounded-full border border-rose-400/30 bg-rose-500/15 px-2 py-0.5 text-[10px] text-rose-300'
                      }
                    >
                      {item.bias}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/10 px-4 py-2.5">
        <p className="text-[10px] text-slate-500">{footerLabel}</p>
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-md border border-cyan-400/40 bg-cyan-500/10 px-2.5 py-1 text-[11px] text-cyan-200 transition-colors hover:bg-cyan-500/20"
        >
          {submitLabel}
          <Send className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
