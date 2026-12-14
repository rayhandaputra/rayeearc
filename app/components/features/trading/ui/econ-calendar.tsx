import type { EconEvent } from '../types';

type EconCalendarProps = {
  title: string;
  badge: string;
  events: EconEvent[];
};

const IMPACT_CLASS: Record<EconEvent['impact'], string> = {
  Tinggi: 'rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-medium text-rose-300',
  Sedang: 'rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-300',
  Rendah: 'rounded bg-neutral/10 px-1.5 py-0.5 text-[10px] font-medium text-slate-300',
};

export function EconCalendar({ title, badge, events }: EconCalendarProps) {
  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-4 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium text-slate-400">{title}</p>
        <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
          {badge}
        </span>
      </div>

      <ul className="mt-3 space-y-1">
        {events.map((event) => (
          <li
            key={event.name}
            className="flex items-center justify-between gap-2 rounded-md px-1 py-1.5 text-xs transition-colors hover:bg-neutral/[0.04]"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span className="shrink-0 font-mono text-[10px] text-slate-500">{event.time}</span>
              <span className="truncate text-slate-300">{event.name}</span>
            </div>
            <span className={`shrink-0 ${IMPACT_CLASS[event.impact]}`}>{event.impact}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
