import { ChevronDown, Plus, Search, Star } from 'lucide-react';
import type { DuaRow } from '../types';

type DuaLibraryProps = {
  tabs: string[];
  filters: string[];
  sortLabel: string;
  searchPlaceholder: string;
  addLabel: string;
  rows: DuaRow[];
  footerLabel: string;
  actions: string[];
};

const MEM_CLASS: Record<DuaRow['memorization'], string> = {
  Hafal: 'rounded-full bg-neutral/10 px-2 py-0.5 text-[10px] font-medium text-slate-200',
  Menghafal: 'rounded-full border border-amber-400/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-300',
  Baru: 'rounded-full border border-dashed border-line/25 px-2 py-0.5 text-[10px] text-slate-400',
};

export function DuaLibrary({
  tabs,
  filters,
  sortLabel,
  searchPlaceholder,
  addLabel,
  rows,
  footerLabel,
  actions,
}: DuaLibraryProps) {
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
            className={
              filter.startsWith('★')
                ? 'flex items-center gap-1 rounded-md border border-amber-400/40 bg-amber-500/10 px-2 py-1 text-[11px] text-amber-300 transition-colors hover:bg-amber-500/20'
                : 'flex items-center gap-1 rounded-md border border-line/15 px-2 py-1 text-[11px] text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100'
            }
          >
            {filter.replace('★ ', '')}
            {filter.startsWith('★') ? null : <ChevronDown className="h-3 w-3 text-slate-500" />}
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
      <div className="scroll-hud max-h-[280px] overflow-y-auto">
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 bg-elevated/95 text-[10px] font-medium text-slate-500 backdrop-blur">
            <tr>
              <th className="w-8 px-4 py-2 font-medium">
                <Star className="h-3 w-3" />
              </th>
              <th className="px-2 py-2 font-medium">Judul</th>
              <th className="px-2 py-2 font-medium">Kategori</th>
              <th className="px-2 py-2 font-medium">Sumber</th>
              <th className="px-2 py-2 font-medium">Hafalan</th>
              <th className="w-14 px-4 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line/[0.05]">
            {rows.map((row) => (
              <tr key={row.id} className="transition-colors hover:bg-neutral/[0.03]">
                <td className="px-4 py-2">
                  <Star
                    className={
                      row.favorite
                        ? 'h-3 w-3 fill-amber-300 text-amber-300'
                        : 'h-3 w-3 text-slate-600'
                    }
                  />
                </td>
                <td className="px-2 py-2">
                  <p className="text-slate-200">{row.title}</p>
                  <p className="text-[10px] text-slate-500">{row.lastRead}</p>
                </td>
                <td className="whitespace-nowrap px-2 py-2">
                  <span className="rounded-full border border-line/15 bg-neutral/5 px-2 py-0.5 text-[10px] text-slate-300">
                    {row.category}
                  </span>
                </td>
                <td className="whitespace-nowrap px-2 py-2 font-mono text-[10px] text-slate-400">
                  {row.source}
                </td>
                <td className="px-2 py-2">
                  <span className={MEM_CLASS[row.memorization]}>{row.memorization}</span>
                </td>
                <td className="px-4 py-2 text-right">
                  <button
                    type="button"
                    className="rounded-md border border-line/15 px-2 py-1 text-[10px] text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
                  >
                    Baca
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/10 px-4 py-2.5">
        <p className="text-[10px] text-slate-500">{footerLabel}</p>
        <div className="flex items-center gap-1.5">
          {actions.map((action) => (
            <button
              key={action}
              type="button"
              className="rounded-md border border-line/15 px-2 py-1 text-[11px] text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
            >
              {action}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
