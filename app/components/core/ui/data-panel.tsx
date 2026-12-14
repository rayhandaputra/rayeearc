import { useState } from 'react';
import { ChevronUp, Download, LayoutGrid, Search } from 'lucide-react';
import type { Column } from '~/builder/types';

type DataPanelProps = {
  title: string;
  columns: Column[];
  rows: Record<string, unknown>[];
  searchPlaceholder?: string;
};

export function DataPanel({
  title,
  columns,
  rows,
  searchPlaceholder = 'Search...',
}: DataPanelProps) {
  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState(false);

  const filtered = query.trim()
    ? rows.filter((row) =>
        Object.values(row).some((val) =>
          String(val ?? '').toLowerCase().includes(query.toLowerCase()),
        ),
      )
    : rows;

  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] backdrop-blur-md shadow-[0_12px_40px_var(--pal-shadow)] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/10 px-4 py-2.5">
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="flex items-center gap-2 text-xs font-medium tracking-wide text-slate-200 hover:text-slate-100"
        >
          <ChevronUp
            className={`h-3.5 w-3.5 text-slate-400 transition-transform ${collapsed ? 'rotate-180' : ''}`}
          />
          <span>{title}</span>
        </button>

        <div className="flex items-center gap-2">
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-36 sm:w-44 rounded-full border border-line/15 bg-well/35 py-1 pl-3 pr-7 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
            />
            <Search className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
          </div>
          <span className="rounded-md p-1 text-slate-400 hover:bg-neutral/10 hover:text-slate-200">
            <Download className="h-3.5 w-3.5" />
          </span>
          <span className="rounded-md bg-neutral/10 p-1 text-cyan-300">
            <LayoutGrid className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>

      {!collapsed && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-line/10 text-[11px] font-medium text-slate-400">
                {columns.map((col) => (
                  <th key={col.key} className="px-4 py-2 font-medium">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line/[0.06]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-4 text-center text-slate-500">
                    Tidak ada hasil cocok.
                  </td>
                </tr>
              ) : (
                filtered.map((row, idx) => (
                  <tr key={idx} className="hover:bg-neutral/[0.04] transition-colors">
                    {columns.map((col, cIdx) => (
                      <td
                        key={col.key}
                        className={`px-4 py-2 ${cIdx === 0 ? 'text-slate-200' : 'text-slate-400'}`}
                      >
                        {String(row[col.key] ?? '-')}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
