import { ChevronDown, Play, Plus, Search } from 'lucide-react';
import type { TaskRow } from '../types';

type TaskBoardProps = {
  tabs: string[];
  filters: string[];
  sortLabel: string;
  searchPlaceholder: string;
  addLabel: string;
  rows: TaskRow[];
  footerLabel: string;
  actions: string[];
};

const PRIORITY_CLASS: Record<TaskRow['priority'], string> = {
  Tinggi: 'text-rose-300',
  Sedang: 'text-amber-300',
  Rendah: 'text-slate-400',
};

const STATUS_CLASS: Record<TaskRow['status'], string> = {
  Selesai: 'rounded-full bg-neutral/10 px-2 py-0.5 text-[10px] text-slate-300',
  Proses: 'rounded-full border border-cyan-400/40 bg-cyan-500/15 px-2 py-0.5 text-[10px] text-cyan-200',
  Todo: 'rounded-full border border-line/15 px-2 py-0.5 text-[10px] text-slate-300',
  Menunggu: 'rounded-full border border-dashed border-amber-400/40 px-2 py-0.5 text-[10px] text-amber-300',
};

export function TaskBoard({
  tabs,
  filters,
  sortLabel,
  searchPlaceholder,
  addLabel,
  rows,
  footerLabel,
  actions,
}: TaskBoardProps) {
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
      <div className="scroll-hud max-h-[280px] overflow-y-auto">
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 bg-elevated/95 text-[10px] font-medium text-slate-500 backdrop-blur">
            <tr>
              <th className="w-8 px-4 py-2 font-medium">
                <span className="block h-3 w-3 rounded-[3px] border border-line/25" />
              </th>
              <th className="px-2 py-2 font-medium">Tugas</th>
              <th className="px-2 py-2 font-medium">Proyek</th>
              <th className="px-2 py-2 font-medium">Prioritas</th>
              <th className="px-2 py-2 font-medium">Status</th>
              <th className="px-2 py-2 font-medium">Tenggat</th>
              <th className="w-10 px-4 py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line/[0.05]">
            {rows.map((row) => (
              <tr key={row.id} className="transition-colors hover:bg-neutral/[0.03]">
                <td className="px-4 py-2">
                  <span
                    className={
                      row.done
                        ? 'block h-3 w-3 rounded-[3px] border border-cyan-400/60 bg-cyan-500/30'
                        : 'block h-3 w-3 rounded-[3px] border border-line/25'
                    }
                  />
                </td>
                <td className="px-2 py-2">
                  <p className={row.done ? 'text-slate-500 line-through' : 'text-slate-200'}>
                    {row.title}
                  </p>
                  {row.sub ? <p className="text-[10px] text-slate-500">{row.sub}</p> : null}
                </td>
                <td className="whitespace-nowrap px-2 py-2">
                  <span className="rounded-full border border-line/15 bg-neutral/5 px-2 py-0.5 text-[10px] text-slate-300">
                    {row.project}
                  </span>
                </td>
                <td className={`px-2 py-2 text-[11px] ${PRIORITY_CLASS[row.priority]}`}>
                  {row.priority}
                </td>
                <td className="px-2 py-2">
                  <span className={STATUS_CLASS[row.status]}>{row.status}</span>
                </td>
                <td className="whitespace-nowrap px-2 py-2 text-[11px] text-slate-400">{row.due}</td>
                <td className="px-4 py-2 text-right">
                  <button
                    type="button"
                    title="Mulai fokus untuk tugas ini"
                    className="flex h-6 w-6 items-center justify-center rounded-md border border-line/15 text-slate-400 transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
                  >
                    <Play className="h-3 w-3" />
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
              className="flex items-center gap-1 rounded-md border border-line/15 px-2 py-1 text-[11px] text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
            >
              {action}
              <ChevronDown className="h-3 w-3 text-slate-500" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
