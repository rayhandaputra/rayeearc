import type { HijriEvent } from '../types';

type HijriCalendarProps = {
  title: string;
  badge: string;
  events: HijriEvent[];
};

export function HijriCalendar({ title, badge, events }: HijriCalendarProps) {
  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-3.5 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <div className="flex items-center justify-between gap-2 border-b border-line/10 pb-2">
        <span className="text-xs font-medium text-slate-200">{title}</span>
        <span className="text-[10px] text-slate-500">{badge}</span>
      </div>

      <ul className="mt-2 space-y-0.5">
        {events.map((event) => (
          <li
            key={event.name}
            className="flex items-center justify-between gap-2 rounded-md px-1 py-1.5 text-xs transition-colors hover:bg-neutral/[0.04]"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span className="shrink-0 font-mono text-[10px] text-slate-500">{event.date}</span>
              <span className="truncate text-slate-300">{event.name}</span>
            </div>
            <span className="shrink-0 text-[10px] text-slate-500">{event.note}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
