import { TrendingDown, TrendingUp } from 'lucide-react';

type BiasPanelProps = {
  title: string;
  instrument: string;
  directions: string[];
  reasonLabel: string;
  reasonPlaceholder: string;
  fields: { label: string; placeholder: string }[];
  confidenceLabel: string;
  actionLabel: string;
  footnote: string;
};

export function BiasPanel({
  title,
  instrument,
  directions,
  reasonLabel,
  reasonPlaceholder,
  fields,
  confidenceLabel,
  actionLabel,
  footnote,
}: BiasPanelProps) {
  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-4 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium text-slate-400">{title}</p>
        <button
          type="button"
          className="flex items-center gap-1 rounded-md border border-line/15 px-2 py-0.5 text-[10px] text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
        >
          {instrument}
          <span className="text-slate-500">▾</span>
        </button>
      </div>

      <div className="mt-3 flex items-center gap-1 rounded-lg border border-line/10 bg-well/30 p-1">
        {directions.map((direction, idx) => (
          <button
            key={direction}
            type="button"
            className={
              idx === 0
                ? 'flex flex-1 items-center justify-center gap-1 rounded-md bg-cyan-500/20 px-2 py-1.5 text-[11px] font-medium text-cyan-200'
                : 'flex flex-1 items-center justify-center gap-1 rounded-md px-2 py-1.5 text-[11px] text-slate-400 transition-colors hover:text-slate-200'
            }
          >
            {idx === 0 ? (
              <TrendingUp className="h-3 w-3" />
            ) : idx === 1 ? (
              <TrendingDown className="h-3 w-3" />
            ) : null}
            {direction}
          </button>
        ))}
      </div>

      <div className="mt-3">
        <p className="text-[10px] font-medium text-slate-400">{reasonLabel}</p>
        <textarea
          rows={3}
          placeholder={reasonPlaceholder}
          className="mt-1 w-full resize-none rounded-lg border border-line/15 bg-well/35 px-3 py-2 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {fields.map((field) => (
          <label key={field.label} className="block">
            <span className="text-[10px] font-medium text-slate-400">{field.label}</span>
            <input
              type="text"
              placeholder={field.placeholder}
              className="mt-1 w-full rounded-lg border border-line/15 bg-well/35 px-2.5 py-1.5 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
            />
          </label>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <p className="text-[10px] font-medium text-slate-400">{confidenceLabel}</p>
        <span className="flex items-center gap-1.5">
          {[0, 1, 2, 3].map((dot) => (
            <span
              key={dot}
              className={
                dot < 2
                  ? 'h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.6)]'
                  : 'h-2.5 w-2.5 rounded-full border border-line/25 bg-neutral/[0.04]'
              }
            />
          ))}
        </span>
      </div>

      <button
        type="button"
        className="mt-3 w-full rounded-lg border border-cyan-400/50 bg-cyan-500/20 py-2 text-xs font-medium text-cyan-100 transition-colors hover:bg-cyan-500/30"
      >
        {actionLabel}
      </button>

      <p className="mt-2 text-center text-[9px] text-slate-500">{footnote}</p>
    </div>
  );
}
