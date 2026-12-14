import type { Column } from '~/builder/types';

type DataTableProps = {
  columns: Column[];
  rows: Record<string, unknown>[];
};

export function DataTable({ columns, rows }: DataTableProps) {
  if (rows.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-muted">
        Belum ada data yang ditampilkan.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-hairline text-xs font-medium uppercase tracking-wider text-muted">
            {columns.map((col) => (
              <th key={col.key} className="pb-3 pr-4">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-hairline">
          {rows.map((row, idx) => (
            <tr key={idx} className="hover:bg-neutral/[0.04] transition-colors">
              {columns.map((col) => (
                <td key={col.key} className="py-3 pr-4 text-slate-200">
                  {String(row[col.key] ?? '-')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
