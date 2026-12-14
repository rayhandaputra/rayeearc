import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { GLOW_TODAY, toGlowDateKey, useGlowStore } from './glow-context';
import { useGlowI18n } from './glow-i18n';
import { glowApi } from '~/modules/glow/api';
import type { GlowInitialPayload } from '../types';

interface GridCell {
  key: string;
  date: Date;
  dayNum: number;
  inMonth: boolean;
  isToday: boolean;
}

function buildMonthCells(viewYear: number, viewMonth: number): GridCell[] {
  const first = new Date(viewYear, viewMonth, 1);
  const start = new Date(first);
  const offset = (first.getDay() + 6) % 7;
  start.setDate(first.getDate() - offset);

  const cells: GridCell[] = [];
  const cursor = new Date(start);
  for (let i = 0; i < 35; i++) {
    cells.push({
      key: toGlowDateKey(cursor),
      date: new Date(cursor),
      dayNum: cursor.getDate(),
      inMonth: cursor.getMonth() === viewMonth,
      isToday: toGlowDateKey(cursor) === toGlowDateKey(GLOW_TODAY),
    });
    cursor.setDate(cursor.getDate() + 1);
  }
  return cells;
}

function monthLabel(year: number, month: number, intlLocale: string) {
  return new Intl.DateTimeFormat(intlLocale, {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month, 1));
}

interface CalendarContextValue {
  view: { year: number; month: number };
  setView: (v: { year: number; month: number }) => void;
  weekdayHeaders: string[];
  shiftMonth: (delta: number) => void;
  cells: GridCell[];
  eventsByDate: Map<string, ReturnType<typeof useGlowStore>['state']['calendarEvents']>;
  monthEvents: ReturnType<typeof useGlowStore>['state']['calendarEvents'];
  activeDate: string | null;
  setActiveDate: (d: string | null) => void;
  eventInput: string;
  setEventInput: (v: string) => void;
  submitEvent: (dateKey: string) => void;
  deleteEvent: (eventId: string) => void;
}

const CalendarContext = createContext<CalendarContextValue | null>(null);

function useCalendarCtx() {
  const ctx = useContext(CalendarContext);
  if (!ctx) throw new Error('useCalendarCtx must be used inside GlowCalendarPage');
  return ctx;
}

export function GlowCalendarPage({ body = [] }: { body?: ReactNode[] }) {
  const { state, addCalendarEvent, setState } = useGlowStore();
  const { intlLocale } = useGlowI18n();
  const [view, setView] = useState({
    year: GLOW_TODAY.getFullYear(),
    month: GLOW_TODAY.getMonth(),
  });
  const [activeDate, setActiveDate] = useState<string | null>(null);
  const [eventInput, setEventInput] = useState('');

  const weekdayHeaders = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) =>
        new Intl.DateTimeFormat(intlLocale, { weekday: 'short' }).format(
          new Date(2024, 0, 1 + i),
        ),
      ),
    [intlLocale],
  );

  const cells = useMemo(() => buildMonthCells(view.year, view.month), [view]);
  const eventsByDate = useMemo(() => {
    const map = new Map<string, typeof state.calendarEvents>();
    for (const event of state.calendarEvents) {
      const list = map.get(event.date) ?? [];
      list.push(event);
      map.set(event.date, list);
    }
    return map;
  }, [state.calendarEvents]);

  const monthPrefix = `${view.year}-${`${view.month + 1}`.padStart(2, '0')}`;
  const monthEvents = state.calendarEvents
    .filter((e) => e.date.startsWith(monthPrefix))
    .sort((a, b) => a.date.localeCompare(b.date));

  const shiftMonth = (delta: number) => {
    setView((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
    setActiveDate(null);
  };

  const submitEvent = (dateKey: string) => {
    const trimmed = eventInput.trim();
    if (!trimmed) {
      setActiveDate(null);
      return;
    }
    addCalendarEvent(dateKey, trimmed);
    setEventInput('');
    setActiveDate(null);
  };

  const deleteEvent = (eventId: string) => {
    void glowApi.calendar.remove(eventId);
    setState((prev: GlowInitialPayload) => ({
      ...prev,
      calendarEvents: prev.calendarEvents.filter((e: { id: string }) => e.id !== eventId),
    }));
  };

  return (
    <CalendarContext.Provider
      value={{
        view,
        setView,
        weekdayHeaders,
        shiftMonth,
        cells,
        eventsByDate,
        monthEvents,
        activeDate,
        setActiveDate,
        eventInput,
        setEventInput,
        submitEvent,
        deleteEvent,
      }}
    >
      <div className="flex flex-col gap-4">{body}</div>
    </CalendarContext.Provider>
  );
}

export function GlowCalendarGrid() {
  const { t, intlLocale, formatDate } = useGlowI18n();
  const {
    view,
    setView,
    weekdayHeaders,
    shiftMonth,
    cells,
    eventsByDate,
    activeDate,
    setActiveDate,
    eventInput,
    setEventInput,
    submitEvent,
    deleteEvent,
  } = useCalendarCtx();

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={t('common.previousMonth')}
            onClick={() => shiftMonth(-1)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e3dcd5] bg-[#faf8f5] text-[#6c625f] transition-colors hover:bg-[#efeae4]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h1 className="text-[20px] font-semibold text-[#2b1e20]">
            {monthLabel(view.year, view.month, intlLocale)}
          </h1>
          <button
            type="button"
            aria-label={t('common.nextMonth')}
            onClick={() => shiftMonth(1)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e3dcd5] bg-[#faf8f5] text-[#6c625f] transition-colors hover:bg-[#efeae4]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            setView({
              year: GLOW_TODAY.getFullYear(),
              month: GLOW_TODAY.getMonth(),
            })
          }
          className="rounded-full border border-[#e3dcd5] bg-[#faf8f5] px-4 py-2 text-[12px] font-medium text-[#4a413e] transition-colors hover:bg-[#efeae4]"
        >
          {t('calendar.thisMonth')}
        </button>
      </div>

      <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-4 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
        <div className="grid grid-cols-7 gap-1.5 pb-1.5">
          {weekdayHeaders.map((day) => (
            <div
              key={day}
              className="py-1 text-center text-[11px] font-medium uppercase tracking-wide text-[#a09690]"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((cell) => {
            const events = eventsByDate.get(cell.key) ?? [];
            const isActive = activeDate === cell.key;
            return (
              <button
                key={cell.key}
                type="button"
                onClick={() => {
                  setActiveDate(isActive ? null : cell.key);
                  setEventInput('');
                }}
                className={`group flex min-h-[72px] flex-col gap-1 rounded-2xl border bg-[#faf8f5] p-2 transition-all ${
                  cell.inMonth
                    ? 'border-[#e5ded6]'
                    : 'border-transparent bg-[#f0ebe5]/60'
                } ${cell.isToday ? 'border-[#281c1d]' : ''} ${
                  isActive
                    ? 'ring-2 ring-[#281c1d] border-[#281c1d] bg-[#fff8f5]'
                    : ''
                }`}
                style={{ cursor: cell.inMonth ? 'pointer' : 'default' }}
                disabled={!cell.inMonth}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold ${
                      cell.isToday
                        ? 'bg-[#281c1d] text-[#fffcfa]'
                        : cell.inMonth
                          ? 'text-[#4a413e]'
                          : 'text-[#b5aba4]'
                    }`}
                  >
                    {cell.dayNum}
                  </span>
                </div>

                {events.map((event) => (
                  <span
                    key={event.id}
                    title={event.title}
                    className="truncate rounded-md px-1.5 py-0.5 text-[10px] font-medium text-[#3a2f2c]"
                    style={{ backgroundColor: event.color ?? '#c9dff2' }}
                  >
                    {event.title}
                  </span>
                ))}
                {events.length > 2 && (
                  <span className="px-1 text-[10px] font-medium text-[#8b817c]">
                    +{events.length - 2} more
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}

export function GlowCalendarHighlights() {
  const { formatDate, t } = useGlowI18n();
  const { monthEvents, activeDate, eventsByDate, eventInput, setEventInput, submitEvent, deleteEvent } = useCalendarCtx();

  const eventsToShow = activeDate
    ? (eventsByDate.get(activeDate) ?? [])
    : monthEvents;

  const targetDate = activeDate || toGlowDateKey(GLOW_TODAY);
  const sectionTitle = activeDate
    ? `${t('calendar.highlights')} - ${formatDate(new Date(`${activeDate}T00:00:00`), { weekday: 'long', month: 'long', day: 'numeric' })}`
    : t('calendar.highlights');

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    submitEvent(targetDate);
  };

  return (
      <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
        <h2 className="text-[16px] font-semibold text-[#2b1e20]">
          {sectionTitle}
        </h2>

        <form onSubmit={handleAddEvent} className="mt-3 flex flex-col gap-2">
          <input
            type="text"
            value={eventInput}
            onChange={(e) => setEventInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setEventInput('');
            }}
            placeholder={t('calendar.eventPlaceholder')}
            autoFocus
            className="w-full rounded-lg border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none focus:border-[#281c1d]"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#281c1d] py-2.5 text-[13px] font-semibold text-[#fffcfa] transition-transform hover:scale-[1.01]"
          >
            {t('calendar.addEvent')}
          </button>
        </form>

        {eventsToShow.length === 0 ? (
          <p className="mt-3 flex items-center gap-2 text-[12px] text-[#8b817c]">
            <CalendarDays className="h-3.5 w-3.5" />
            {t('calendar.noHighlights')}
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-[#ede7e0]/80">
            {eventsToShow.map((event) => {
              const date = new Date(`${event.date}T00:00:00`);
              return (
                <li key={event.id} className="flex items-center gap-2.5 py-2.5 first:pt-0 last:pb-0">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: event.color ?? '#c9dff2' }}
                  />
                  {!activeDate ? (
                    <span className="w-24 shrink-0 text-[11.5px] font-medium tabular-nums text-[#8b817c]">
                      {formatDate(date, { weekday: 'short', month: 'short', day: 'numeric' })}
                    </span>
                  ) : null}
                  <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-[#2b1e20]">
                    {event.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteEvent(event.id)}
                    aria-label={t('calendar.deleteEvent')}
                    className="flex h-6 w-6 items-center justify-center rounded-full text-[#b5aba4] hover:text-[#d95c4e] hover:bg-[#efeae4] transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
  );
}

export function GlowCalendarView() {
  return (
    <GlowCalendarPage
      body={[<GlowCalendarGrid key="grid" />, <GlowCalendarHighlights key="highlights" />]}
    />
  );
}

export function GlowCalendarAddButton() {
  const { t, formatDate } = useGlowI18n();
  return (
    <button
      type="button"
      aria-label={t('calendar.addEvent')}
      onClick={() => {
        const buttons = document.querySelectorAll<HTMLButtonElement>(
          `button[aria-label^="${t('calendar.addEvent')}"]`,
        );
        const todayKey = toGlowDateKey(GLOW_TODAY);
        const target =
          document.querySelector<HTMLButtonElement>(
            `button[aria-label="${t('calendar.addEventOn', {
              date: formatDate(new Date(`${todayKey}T00:00:00`), {
                month: 'short',
                day: 'numeric',
              }),
            })}"]`,
          ) ?? buttons[buttons.length - 1];
        target?.click();
      }}
      className="fixed bottom-16 right-5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-[#281c1d] text-[#fffcfa] shadow-[0_4px_14px_rgba(40,28,29,0.28)] transition-transform hover:scale-105 sm:right-8"
    >
      <Plus className="h-5 w-5" />
    </button>
  );
}
