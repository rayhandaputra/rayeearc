import { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, MoreHorizontal, Plus } from 'lucide-react';
import { GLOW_TODAY, toGlowDateKey, useGlowStore } from './glow-context';
import { useGlowI18n } from './glow-i18n';

const TODAY_KEY = toGlowDateKey(GLOW_TODAY);

function formatDuration(min: number) {
  if (min <= 0) return '–';
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h}h ${m > 0 ? `${m}m` : ''}`.trim() : `${m}m`;
}

export function GlowFitnessView() {
  const { state, addWorkout, toggleWorkout, setWorkoutNote } = useGlowStore();
  const { t, formatDate } = useGlowI18n();

  const [weekOffset, setWeekOffset] = useState(0);
  const [addingDayKey, setAddingDayKey] = useState<string | null>(null);
  const [activity, setActivity] = useState('Yoga');
  const [time, setTime] = useState('6:20 am');
  const [length, setLength] = useState('30');

  const weekDays = useMemo(() => {
    const start = new Date(GLOW_TODAY);
    start.setDate(start.getDate() + weekOffset * 7);
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      const key = toGlowDateKey(date);
      return {
        key,
        dayShort: formatDate(date, { weekday: 'short' }),
        dayNum: date.getDate(),
        isToday: key === TODAY_KEY,
      };
    });
  }, [weekOffset]);

  const weekKeys = weekDays.map((d) => d.key);
  const weekWorkouts = state.fitnessWorkouts.filter((w) => weekKeys.includes(w.date));
  const doneCount = weekWorkouts.filter((w) => w.done).length;
  const activeDays = new Set(weekWorkouts.filter((w) => w.done).map((w) => w.date)).size;
  const plannedDays = new Set(weekWorkouts.map((w) => w.date)).size;
  const totalTime = weekWorkouts
    .filter((w) => w.done)
    .reduce((sum, w) => sum + w.lengthMin, 0);

  const todayWorkouts = state.fitnessWorkouts.filter((w) => w.date === TODAY_KEY);
  const todayDone = todayWorkouts.filter((w) => w.done).length;

  const monthCells = useMemo(() => {
    const first = new Date(GLOW_TODAY.getFullYear(), GLOW_TODAY.getMonth(), 1);
    const start = new Date(first);
    start.setDate(first.getDate() - ((first.getDay() + 6) % 7));
    return Array.from({ length: 35 }, (_, i) => {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      const key = toGlowDateKey(date);
      return {
        key,
        dayNum: date.getDate(),
        inMonth: date.getMonth() === GLOW_TODAY.getMonth(),
      };
    });
  }, []);

  const workoutsByDate = useMemo(() => {
    const map = new Map<string, typeof state.fitnessWorkouts>();
    for (const w of state.fitnessWorkouts) {
      const list = map.get(w.date) ?? [];
      list.push(w);
      map.set(w.date, list);
    }
    return map;
  }, [state.fitnessWorkouts]);

  const monthDone = state.fitnessWorkouts.filter(
    (w) => w.done && w.date.startsWith(`${GLOW_TODAY.getFullYear()}-12`),
  );
  const monthTotalMin = monthDone.reduce((sum, w) => sum + w.lengthMin, 0);

  const weekLabel = () => {
    const start = new Date(weekDays[0].key);
    const end = new Date(weekDays[6].key);
    const fmt = (d: Date) => formatDate(d, { month: 'short', day: 'numeric' });
    return `${fmt(start)} – ${fmt(end)}`;
  };

  const submitWorkout = (dayKey: string) => {
    const trimmed = activity.trim();
    if (trimmed) {
      addWorkout(dayKey, trimmed, time.trim() || '6:20 am', Number(length) || 30);
    }
    setAddingDayKey(null);
  };

  const renderRow = (day: (typeof weekDays)[number]) => {
    const dayWorkouts = workoutsByDate.get(day.key) ?? [];
    return (
      <>
        {dayWorkouts.length === 0 ? (
          <tr key={day.key} className="border-b border-[#ede7e0]/70 last:border-0">
            <td className="py-2 pl-1 pr-2">
              <div className="flex items-center gap-2">
                <span
                  className={`flex w-10 shrink-0 flex-col items-center rounded-lg px-1.5 py-1 text-[10.5px] font-semibold leading-tight ${
                    day.isToday
                      ? 'bg-[#281c1d] text-[#fffcfa]'
                      : 'text-[#8b817c]'
                  }`}
                >
                  {day.dayShort}
                  <span className="tabular-nums">{day.dayNum}</span>
                </span>
              </div>
            </td>
            <td colSpan={3} className="py-2 pr-2 text-[11.5px] text-[#b5aba4]">
              —
            </td>
            <td className="py-2 pr-1 text-right">
              {addingDayKey === day.key ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitWorkout(day.key);
                  }}
                  className="flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    value={activity}
                    onChange={(e) => setActivity(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setAddingDayKey(null);
                    }}
                    onBlur={() => submitWorkout(day.key)}
                    placeholder="Activity"
                    autoFocus
                    className="w-20 rounded-lg border border-[#dfd7cf] bg-white px-1.5 py-1 text-[10.5px] text-[#2b1e20] outline-none focus:border-[#281c1d]"
                  />
                  <input
                    type="text"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    placeholder="6:20 am"
                    className="w-16 rounded-lg border border-[#dfd7cf] bg-white px-1.5 py-1 text-[10.5px] tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
                  />
                  <input
                    type="text"
                    value={length}
                    onChange={(e) => setLength(e.target.value)}
                    placeholder="30"
                    className="w-10 rounded-lg border border-[#dfd7cf] bg-white px-1.5 py-1 text-[10.5px] tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
                  />
                </form>
              ) : (
                <button
                  type="button"
                  aria-label={`Add workout on ${day.key}`}
                  onClick={() => {
                    setAddingDayKey(day.key);
                    setActivity('Yoga');
                  }}
                  className="flex h-6 w-6 items-center justify-center rounded-full text-[#b5aba4] transition-colors hover:bg-[#efeae4] hover:text-[#281c1d]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              )}
            </td>
          </tr>
        ) : (
          dayWorkouts.map((w, idx) => (
            <tr
              key={w.id}
              className="border-b border-[#ede7e0]/70 last:border-0"
            >
              <td className="py-2 pl-1 pr-2">
                {idx === 0 && (
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex w-10 shrink-0 flex-col items-center rounded-lg px-1.5 py-1 text-[10.5px] font-semibold leading-tight ${
                        day.isToday ? 'bg-[#281c1d] text-[#fffcfa]' : 'text-[#8b817c]'
                      }`}
                    >
                      {day.dayShort}
                      <span className="tabular-nums">{day.dayNum}</span>
                    </span>
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: w.done ? '#8ea48b' : '#d97736' }}
                    />
                  </div>
                )}
              </td>
              <td className="py-2 pr-2">
                <p
                  className={`text-[11.5px] font-medium ${
                    w.done ? 'text-[#7c726d] line-through' : 'text-[#2b1e20]'
                  }`}
                >
                  {w.activity}
                </p>
                <p className="text-[10px] text-[#a09690]">{w.done ? 'Done' : 'Planned'}</p>
              </td>
              <td className="py-2 pr-2 text-[11px] tabular-nums text-[#6c625f]">{w.time}</td>
              <td className="py-2 pr-2 text-[11px] tabular-nums text-[#6c625f]">
                {w.lengthMin} min
              </td>
              <td className="py-2 pr-1">
                <div className="flex items-center justify-end gap-1.5">
                  <input
                    type="text"
                    value={w.note ?? ''}
                    onChange={(e) => setWorkoutNote(w.id, e.target.value)}
                    placeholder="Notes"
                    className="w-24 rounded-lg border border-transparent bg-transparent px-1.5 py-1 text-[10.5px] text-[#4a413e] outline-none transition-colors placeholder:text-[#c3bab2] hover:border-[#dfd7cf] focus:border-[#281c1d] focus:bg-white"
                  />
                  <button
                    type="button"
                    aria-label={w.done ? 'Mark as not done' : 'Mark as done'}
                    onClick={() => toggleWorkout(w.id)}
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors ${
                      w.done
                        ? 'bg-[#8ea48b] text-white'
                        : 'border border-[#cbc2b9] text-transparent hover:border-[#8ea48b]'
                    }`}
                  >
                    <Check className="h-2.5 w-2.5 stroke-[2.5]" />
                  </button>
                </div>
              </td>
            </tr>
          ))
        )}
      </>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous week"
            onClick={() => setWeekOffset((v) => v - 1)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e3dcd5] bg-[#faf8f5] text-[#6c625f] transition-colors hover:bg-[#efeae4]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-[15px] font-semibold tabular-nums text-[#2b1e20]">
            {weekLabel()}
          </span>
          <button
            type="button"
            aria-label="Next week"
            onClick={() => setWeekOffset((v) => v + 1)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e3dcd5] bg-[#faf8f5] text-[#6c625f] transition-colors hover:bg-[#efeae4]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[220px_1fr]">
          <div>
            <p className="text-[12px] font-medium text-[#6c625f]">Workouts this week</p>
            <p className="mt-1 text-[34px] font-semibold leading-none text-[#2b1e20]">
              {doneCount}
              <span className="text-[18px] font-medium text-[#a09690]">/{state.fitnessGoal}</span>
            </p>
            <button
              type="button"
              className="mt-2 border-b border-[#8b817c] text-[11.5px] font-medium text-[#4a413e] transition-colors hover:text-[#281c1d]"
            >
              Goal: {state.fitnessGoal} a week
            </button>
            <p className="mt-1.5 text-[11px] text-[#8b817c]">
              Planned {plannedDays}/7 done
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { label: 'Total time', value: formatDuration(totalTime) },
                { label: 'Week streak', value: '1 week' },
                { label: 'Active days', value: `${activeDays}/7` },
                { label: 'Steps', value: '–' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#e5ded6] bg-[#faf8f5] px-3.5 py-2.5"
                >
                  <p className="text-[10.5px] font-medium text-[#8b817c]">{stat.label}</p>
                  <p className="mt-0.5 text-[14px] font-semibold tabular-nums text-[#2b1e20]">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-[11.5px] text-[#a09690]">
              Tap + on a day to add a workout, or check one off from your plans.
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.25fr_1fr]">
        <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-[#2b1e20]">Workout log</h2>
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-medium tabular-nums text-[#8b817c]">
                {activeDays}/7 active days
              </span>
              <button
                type="button"
                className="rounded-full border border-[#e3dcd5] bg-[#faf8f5] px-3 py-1.5 text-[11.5px] font-medium text-[#4a413e] transition-colors hover:bg-[#efeae4]"
              >
                Edit types
              </button>
            </div>
          </div>

          <table className="mt-3 w-full">
            <thead>
              <tr className="text-left text-[10px] font-medium uppercase tracking-wider text-[#a09690]">
                <th className="pb-1.5 pl-1 font-medium">Activity</th>
                <th className="pb-1.5 font-medium">Time</th>
                <th className="pb-1.5 font-medium">Length</th>
                <th className="pb-1.5 pr-1 text-right font-medium">Notes</th>
              </tr>
            </thead>
            <tbody>{weekDays.map(renderRow)}</tbody>
          </table>
        </section>

        <div className="flex flex-col gap-4">
          <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-semibold text-[#2b1e20]">Today&apos;s workouts</h2>
              <span className="text-[12px] font-medium tabular-nums text-[#8b817c]">
                {todayDone}/{todayWorkouts.length} done
              </span>
            </div>

            {todayWorkouts.length === 0 ? (
              <p className="mt-3 text-[12px] text-[#8b817c]">
                Nothing planned today. Tap + on a day in the log to add one.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#ede7e0]/80">
                {todayWorkouts.map((w) => (
                  <li key={w.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => toggleWorkout(w.id)}
                      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full transition-colors ${
                        w.done
                          ? 'bg-[#8ea48b] text-white'
                          : 'border border-[#cbc2b9] text-transparent hover:border-[#8ea48b]'
                      }`}
                    >
                      <Check className="h-3 w-3 stroke-[2.5]" />
                    </button>
                    <span className="w-14 shrink-0 text-[11.5px] font-medium tabular-nums text-[#968c87]">
                      {w.time}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-[12.5px] font-medium ${
                          w.done
                            ? 'text-[#7c726d] line-through decoration-[#a59b96]'
                            : 'text-[#2b1e20]'
                        }`}
                      >
                        {w.activity}
                      </p>
                      <p className="text-[10.5px] text-[#a09690]">{w.lengthMin} min</p>
                    </div>
                    <MoreHorizontal className="h-4 w-4 shrink-0 text-[#b5aba4]" />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-[24px] bg-[#281c1d] p-5 text-[#fffcfa] shadow-[0_3px_12px_rgba(40,28,29,0.2)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-semibold">Training days</h2>
              <span className="text-[12px] font-medium text-[#cfc3b8]">{formatDate(GLOW_TODAY, { month: 'long' })}</span>
            </div>

            <div className="mt-3 grid grid-cols-7 gap-y-1.5 text-center">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <span key={d} className="text-[9px] font-medium text-[#a89a95]">
                  {d}
                </span>
              ))}
              {monthCells.map((cell) => {
                const dayWorkouts = workoutsByDate.get(cell.key) ?? [];
                const hasDone = dayWorkouts.some((w) => w.done);
                const hasPlanned = dayWorkouts.some((w) => !w.done);
                const isToday = cell.key === TODAY_KEY;
                return (
                  <div key={cell.key} className="flex items-center justify-center">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold ${
                        !cell.inMonth
                          ? 'text-[#5c4f4d]'
                          : hasDone
                            ? 'bg-[#8ea48b] text-[#281c1d]'
                            : hasPlanned
                              ? 'bg-[#4a3a3c] text-[#e7ddd8]'
                              : isToday
                                ? 'border border-[#fffcfa] text-[#fffcfa]'
                                : 'text-[#cfc3b8]'
                      }`}
                    >
                      {cell.dayNum}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3 text-[10px] text-[#cfc3b8]">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#8ea48b]" /> Done
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#4a3a3c]" /> Planned
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full border border-[#cfc3b8]" /> {t('nav.today')}
              </span>
            </div>

            <p className="mt-2.5 text-[10.5px] font-medium text-[#e7ddd8]">
              {monthDone.length} workouts · {formatDuration(monthTotalMin)}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function GlowFitnessAddButton() {
  return (
    <button
      type="button"
      aria-label="Add workout"
      onClick={() => {
        const todayButton = document.querySelector<HTMLButtonElement>(
          'button[aria-label="Add workout on ' + TODAY_KEY + '"]',
        );
        if (todayButton) {
          todayButton.click();
          todayButton.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }}
      className="fixed bottom-16 right-5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-[#281c1d] text-[#fffcfa] shadow-[0_4px_14px_rgba(40,28,29,0.28)] transition-transform hover:scale-105 sm:right-8"
    >
      <Plus className="h-5 w-5" />
    </button>
  );
}
