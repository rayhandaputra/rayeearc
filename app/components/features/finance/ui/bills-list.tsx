import type { BillItem } from '../types';

type BillsListProps = {
  title: string;
  items: BillItem[];
};

export function BillsList({ title, items }: BillsListProps) {
  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-3.5 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <div className="flex items-center justify-between gap-2 border-b border-line/10 pb-2">
        <span className="text-xs font-medium text-slate-200">{title}</span>
        <button
          type="button"
          className="text-[10px] text-cyan-300 underline-offset-2 transition-colors hover:text-cyan-200 hover:underline"
        >
          Lihat semua
        </button>
      </div>

      <ul className="mt-2 space-y-0.5">
        {items.map((bill) => (
          <li
            key={bill.nama}
            className="flex items-center justify-between gap-2 rounded-md px-1 py-1.5 text-xs transition-colors hover:bg-neutral/[0.04]"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span className="shrink-0 font-mono text-[10px] text-slate-500">{bill.tanggal}</span>
              <span className="truncate text-slate-300">{bill.nama}</span>
            </div>
            <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-200">
              {bill.nominal}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
