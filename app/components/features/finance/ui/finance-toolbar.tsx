import { ArrowLeft, ChevronDown, Eye } from 'lucide-react';
import { Link } from 'react-router';

type FinanceToolbarProps = {
  month: string;
  account: string;
  backTo?: string;
};

export function FinanceToolbar({ month, account, backTo }: FinanceToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        {backTo ? (
          <Link
            to={backTo}
            className="flex items-center gap-1.5 rounded-lg border border-line/15 bg-neutral/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition-colors hover:border-line/30 hover:text-slate-100"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-slate-400" />
            Overview
          </Link>
        ) : null}
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-lg border border-line/15 bg-neutral/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition-colors hover:border-line/30"
        >
          {month}
          <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
        </button>
        <button
          type="button"
          className="flex items-center gap-1.5 rounded-lg border border-line/15 bg-neutral/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition-colors hover:border-line/30"
        >
          {account}
          <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
        </button>
      </div>

      <button
        type="button"
        title="Sembunyikan nominal"
        className="flex h-7 w-7 items-center justify-center rounded-lg border border-line/15 text-slate-400 transition-colors hover:border-line/30 hover:text-slate-100"
      >
        <Eye className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
