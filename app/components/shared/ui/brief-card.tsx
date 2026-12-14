import { ArrowUpRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router';
import type { BriefMetric } from '~/components/shared/types';

type BriefCardProps = {
  title: string;
  metrics: BriefMetric[];
  suggestion: string;
  to: string;
};

export function BriefCard({ title, metrics, suggestion, to }: BriefCardProps) {
  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-3.5 backdrop-blur-md shadow-[0_8px_30px_var(--pal-shadow)] space-y-3">
      <div className="flex items-center justify-between border-b border-line/10 pb-2">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-cyan-500/20 text-cyan-300">
            <Sparkles className="h-3 w-3" />
          </span>
          <span className="text-xs font-medium text-slate-200">{title}</span>
        </div>
        <Link
          to={to}
          className="flex items-center gap-1 rounded-md border border-line/15 px-2 py-0.5 text-[10px] text-slate-300 hover:border-cyan-400/50 hover:text-slate-100 transition-colors"
        >
          <span>Detail</span>
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2.5 text-[10px]">
        <div className="space-y-2 rounded-lg border border-line/10 bg-well/30 p-2.5">
          <p className="font-medium text-slate-300">Progres hari ini</p>
          <div className="flex items-end gap-2.5 pt-1">
            {metrics.map((metric) => (
              <div key={metric.label} className="flex flex-1 flex-col items-center gap-1">
                <div className="flex h-8 w-full items-end justify-center">
                  <span
                    className="w-2 rounded-full"
                    style={{
                      height: `${Math.round((metric.done / metric.total) * 100)}%`,
                      background: metric.color,
                    }}
                  />
                </div>
                <span className="text-[9px] text-slate-500 tabular-nums">
                  {metric.label} {metric.done}/{metric.total}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-1.5 rounded-lg border border-line/10 bg-well/30 p-2.5">
          <p className="rounded bg-neutral/10 px-2 py-1 text-slate-200">Saran berikutnya</p>
          <p className="leading-relaxed text-slate-400">{suggestion}</p>
        </div>
      </div>
    </div>
  );
}
