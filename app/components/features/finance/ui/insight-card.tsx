import { Lightbulb } from 'lucide-react';

type InsightCardProps = {
  title: string;
  body: string;
  chips: string[];
};

export function InsightCard({ title, body, chips }: InsightCardProps) {
  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-3.5 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <div className="flex items-center gap-2 border-b border-line/10 pb-2">
        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-cyan-500/20 text-cyan-300">
          <Lightbulb className="h-3 w-3" />
        </span>
        <span className="text-xs font-medium text-slate-200">{title}</span>
      </div>

      <p className="mt-2.5 text-[11px] leading-relaxed text-slate-400">{body}</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {chips.map((chip) => (
          <button
            key={chip}
            type="button"
            className="rounded-full border border-line/15 px-2.5 py-1 text-[10px] text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-slate-100"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}
