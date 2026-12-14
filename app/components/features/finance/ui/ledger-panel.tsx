import { ChevronDown, ChevronLeft, ChevronRight, Download, Search } from 'lucide-react';
import type { Transaction } from '../types';

type LedgerPanelProps = {
  tabs: string[];
  filters: string[];
  searchPlaceholder: string;
  rows: Transaction[];
  summary: string;
  totalLabel: string;
};

const PAGES = [1, 2];

export function LedgerPanel({
  tabs,
  filters,
  searchPlaceholder,
  rows,
  summary,
  totalLabel,
}: LedgerPanelProps) {
  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] shadow-[0_12px_40px_var(--pal-shadow)] backdrop-blur-md">
      {/* Tabs + export */}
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
          <Download className="h-3 w-3" />
          Ekspor CSV
        </button>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2 px-4 py-2.5">
        <div className="relative">
          <input
            type="text"
            placeholder={searchPlaceholder}
            className="w-40 rounded-md border border-line/15 bg-well/35 py-1 pl-2.5 pr-6 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none sm:w-52"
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
          Terbaru
          <ChevronDown className="h-3 w-3 text-slate-500" />
        </button>
      </div>

      {/* Table */}
      <div className="scroll-hud max-h-[340px] overflow-y-auto">
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 bg-elevated/95 text-[10px] font-medium text-slate-500 backdrop-blur">
            <tr>
              <th className="w-8 px-4 py-2 font-medium">
                <span className="block h-3 w-3 rounded-[3px] border border-line/25" />
              </th>
              <th className="px-2 py-2 font-medium">Tanggal</th>
              <th className="px-2 py-2 font-medium">Keterangan</th>
              <th className="px-2 py-2 font-medium">Kategori</th>
              <th className="px-2 py-2 font-medium">Akun</th>
              <th className="px-4 py-2 text-right font-medium">Nominal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/[0.05]">
            {rows.map((row) => (
              <tr key={row.id} className="transition-colors hover:bg-neutral/[0.03]">
                <td className="px-4 py-2">
                  <span className="block h-3 w-3 rounded-[3px] border border-line/25" />
                </td>
                <td className="whitespace-nowrap px-2 py-2 font-mono text-[11px] text-slate-400">
                  {row.tanggal}
                </td>
                <td className="px-2 py-2">
                  <p className="text-slate-200">{row.keterangan}</p>
                  <p className="text-[10px] text-slate-500">
                    {row.anggota}
                    {row.catatan ? ` · ${row.catatan}` : ''}
                  </p>
                </td>
                <td className="px-2 py-2">
                  <span className="rounded-full border border-line/15 bg-neutral/5 px-2 py-0.5 text-[10px] text-slate-300">
                    {row.kategori}
                  </span>
                </td>
                <td className="whitespace-nowrap px-2 py-2 text-[11px] text-slate-400">{row.akun}</td>
                <td
                  className={
                    row.nominal < 0
                      ? 'whitespace-nowrap px-4 py-2 text-right font-mono text-[11px] tabular-nums text-rose-300'
                      : 'whitespace-nowrap px-4 py-2 text-right font-mono text-[11px] tabular-nums text-emerald-300'
                  }
                >
                  {row.nominal < 0 ? '-' : '+'}Rp {Math.abs(row.nominal).toLocaleString('id-ID')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/10 px-4 py-2.5">
        <p className="text-[10px] text-slate-500">
          {summary}
          <span className="mx-1.5">·</span>
          {totalLabel}
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="flex h-6 w-6 items-center justify-center rounded-md border border-line/15 text-slate-400 transition-colors hover:border-line/30 hover:text-slate-100"
          >
            <ChevronLeft className="h-3 w-3" />
          </button>
          {PAGES.map((page) => (
            <button
              key={page}
              type="button"
              className={
                page === 1
                  ? 'flex h-6 w-6 items-center justify-center rounded-md border border-cyan-400/40 bg-cyan-500/15 font-mono text-[10px] text-cyan-200'
                  : 'flex h-6 w-6 items-center justify-center rounded-md border border-line/15 font-mono text-[10px] text-slate-400 transition-colors hover:border-line/30 hover:text-slate-100'
              }
            >
              {page}
            </button>
          ))}
          <button
            type="button"
            className="flex h-6 w-6 items-center justify-center rounded-md border border-line/15 text-slate-400 transition-colors hover:border-line/30 hover:text-slate-100"
          >
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
