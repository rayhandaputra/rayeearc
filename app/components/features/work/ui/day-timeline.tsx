import type { TimelineBlock } from '../types';

type DayTimelineProps = {
  title: string;
  blocks: TimelineBlock[];
  startHour?: number;
  endHour?: number;
  note?: string;
};

const START = 8;
const END = 18;
const HOURS = [8, 10, 12, 14, 16, 18];

const KIND_STYLE: Record<TimelineBlock['kind'], { base: string; planned: string }> = {
  focus: {
    base: 'border border-cyan-400/50 bg-cyan-500/25 text-cyan-100',
    planned: 'border border-dashed border-cyan-400/40 bg-cyan-500/5 text-cyan-300/80',
  },
  meeting: {
    base: 'border border-line/20 bg-neutral/25 text-slate-100',
    planned: 'border border-dashed border-line/20 bg-neutral/[0.06] text-slate-400',
  },
  plan: {
    base: 'border border-line/20 bg-neutral/[0.08] text-slate-300',
    planned: 'border border-dashed border-line/20 bg-transparent text-slate-500',
  },
  break: {
    base: 'border border-line/15 bg-transparent text-slate-400',
    planned: 'border border-dashed border-line/15 bg-transparent text-slate-500',
  },
  worship: {
    base: 'border border-dashed border-violet-400/50 bg-violet-500/10 text-violet-200',
    planned: 'border border-dashed border-violet-400/40 bg-transparent text-violet-300/80',
  },
};

export function DayTimeline({ title, blocks, note }: DayTimelineProps) {
  const span = END - START;

  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-4 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-medium text-slate-400">{title}</p>
        <p className="flex items-center gap-3 text-[9px] text-slate-500">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-[3px] bg-cyan-500/60" />
            fokus sesuai
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-[3px] bg-neutral/30" />
            meeting
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-[3px] border border-dashed border-line/30" />
            rencana
          </span>
          {note ? <span>· {note}</span> : null}
        </p>
      </div>

      <div className="relative mt-3 h-10 overflow-hidden rounded-lg border border-line/10 bg-well/25">
        {blocks.map((block, idx) => {
          const left = ((block.from - START) / span) * 100;
          const width = ((block.to - block.from) / span) * 100;
          const style = KIND_STYLE[block.kind][block.planned ? 'planned' : 'base'];
          return (
            <span
              key={`${block.label}-${idx}`}
              title={`${block.label} · ${String(Math.floor(block.from)).padStart(2, '0')}.00`}
              className={`absolute top-1.5 flex h-7 items-center justify-center overflow-hidden rounded-md px-1 ${style}`}
              style={{ left: `${left}%`, width: `${width}%` }}
            >
              <span className="truncate text-[9px] font-medium">{block.label}</span>
            </span>
          );
        })}
      </div>

      <div className="mt-1 flex justify-between font-mono text-[9px] text-slate-500">
        {HOURS.map((hour) => (
          <span key={hour}>{String(hour).padStart(2, '0')}.00</span>
        ))}
      </div>
    </div>
  );
}
