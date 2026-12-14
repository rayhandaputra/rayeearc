import type { CalendarMonth } from '~/components/shared/types';
import type { CalendarEvent } from '../types';

type CalendarCardProps = {
  title: string;
  month: CalendarMonth;
  events: CalendarEvent[];
};

const WEEKDAYS = ['S', 'S', 'R', 'K', 'J', 'S', 'M'];

const KIND_CLASS: Record<CalendarEvent['kind'], string> = {
  Meeting: 'rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] font-medium text-cyan-300',
  Tagihan: 'rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-300',
  Keluarga: 'rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-medium text-violet-300',
};

const KIND_DOT: Record<CalendarEvent['kind'], string> = {
  Meeting: 'bg-cyan-400',
  Tagihan: 'bg-amber-400',
  Keluarga: 'bg-violet-400',
};

export function CalendarCard({ title, month, events }: CalendarCardProps) {
  const eventDays = new Map<number, CalendarEvent['kind'][]>();
  for (const event of events) {
    const day = Number(event.date.slice(-2));
    eventDays.set(day, [...(eventDays.get(day) ?? []), event.kind]);
  }

  const cells: (number | null)[] = [
    ...Array.from({ length: month.firstWeekday }, () => null),
    ...Array.from({ length: month.days }, (_, i) => i + 1),
  ];

  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-4 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-medium text-slate-400">{title}</p>
        <span className="rounded-full border border-line/15 px-2 py-0.5 font-mono text-[10px] text-slate-400">
          {month.label}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-y-1 text-center">
        {WEEKDAYS.map((day, idx) => (
          <span key={`${day}-${idx}`} className="text-[10px] font-medium text-slate-500">
            {day}
          </span>
        ))}
        {cells.map((day, idx) =>
          day === null ? (
            <span key={`blank-${idx}`} />
          ) : (
            <span
              key={day}
              className={
                day === month.today
                  ? 'relative mx-auto flex h-6 w-6 items-center justify-center rounded-md bg-cyan-500/20 font-mono text-[10px] font-semibold text-cyan-200'
                  : 'relative mx-auto flex h-6 w-6 items-center justify-center rounded-md font-mono text-[10px] text-slate-400'
              }
            >
              {day}
              {eventDays.has(day) ? (
                <span className="absolute -bottom-0.5 flex gap-0.5">
                  {eventDays.get(day)!.map((kind, dotIdx) => (
                    <span key={dotIdx} className={`h-1 w-1 rounded-full ${KIND_DOT[kind]}`} />
                  ))}
                </span>
              ) : null}
            </span>
          ),
        )}
      </div>

      <ul className="scroll-hud mt-3 max-h-40 space-y-1 overflow-y-auto border-t border-line/10 pt-2">
        {events.map((event) => (
          <li
            key={event.id}
            className="flex items-center justify-between gap-2 rounded-md px-1 py-1.5 text-xs transition-colors hover:bg-neutral/[0.04]"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span className="shrink-0 font-mono text-[10px] text-slate-500">
                {Number(event.date.slice(-2))} Des
              </span>
              <span className="truncate text-slate-300">{event.title}</span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="font-mono text-[10px] text-slate-500">{event.time}</span>
              <span className={KIND_CLASS[event.kind]}>{event.kind}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
