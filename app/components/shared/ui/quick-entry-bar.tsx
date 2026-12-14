import { CornerDownLeft } from 'lucide-react';

type QuickEntryBarProps = {
  hint: string;
  actions: string[];
};

export function QuickEntryBar({ hint, actions }: QuickEntryBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-0 flex-1">
        <input
          type="text"
          placeholder={hint}
          className="w-full rounded-lg border border-line/15 bg-well/35 px-3 py-2 pr-16 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
        />
        <CornerDownLeft className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-500" />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {actions.map((action, idx) => (
          <button
            key={action}
            type="button"
            className={
              idx === 0
                ? 'rounded-lg border border-cyan-400/50 bg-cyan-500/20 px-3 py-2 text-[11px] font-medium text-cyan-100 transition-colors hover:bg-cyan-500/30'
                : 'rounded-lg border border-line/15 bg-neutral/[0.04] px-3 py-2 text-[11px] text-slate-300 backdrop-blur-md transition-colors hover:border-line/30 hover:text-slate-100'
            }
          >
            {action}
          </button>
        ))}
      </div>
    </div>
  );
}
