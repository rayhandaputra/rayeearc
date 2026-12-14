import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus, Trash2, Clock } from 'lucide-react';
import type { GlowKey } from '~/modules/glow/i18n';
import type { WorkPriority, WorkTaskItem } from '../types';
import { useGlowStore } from './glow-context';
import { useGlowI18n } from './glow-i18n';
import { GLOW_TODAY, toGlowDateKey } from './glow-context';

function formatAgendaDate(
  offset: number,
  formatDate: (date: Date, opts?: Intl.DateTimeFormatOptions) => string,
) {
  const date = new Date(GLOW_TODAY);
  date.setDate(date.getDate() + offset);
  return formatDate(date, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

const PRIORITY_CHIPS: { id: WorkPriority; dot: string }[] = [
  { id: 'high', dot: '#d95c4e' },
  { id: 'medium', dot: '#d97736' },
  { id: 'low', dot: '#8b817c' },
  { id: 'none', dot: '#c3bab2' },
];

const PRIORITY_KEYS: Record<WorkPriority, GlowKey> = {
  high: 'priority.high',
  medium: 'priority.medium',
  low: 'priority.low',
  none: 'priority.none',
};

function TaskRow({ task, onToggle, onDelete }: { task: WorkTaskItem; onToggle: () => void; onDelete: () => void }) {
  const { t } = useGlowI18n();
  return (
    <li className="group flex items-center justify-between gap-2.5 py-2.5 first:pt-0 last:pb-0">
      <button
        type="button"
        onClick={onToggle}
        className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
      >
        <span
          className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full transition-colors ${
            task.done
              ? 'bg-[#8ea48b] text-white'
              : 'border border-[#cbc2b9] text-transparent hover:border-[#8ea48b]'
          }`}
        >
          <Check className="h-3 w-3 stroke-[2.5]" />
        </span>
        <span
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ backgroundColor: task.dotColor }}
        />
        <span className="min-w-0 flex-1">
          <span
            className={`block truncate text-[12.5px] leading-snug ${
              task.done
                ? 'text-[#7c726d] line-through decoration-[#a59b96]'
                : 'font-medium text-[#2b1e20]'
            }`}
          >
            {task.title}
          </span>
          {(task.subtitle || task.time) && (
            <span className="mt-0.5 block text-[11px] text-[#a09690]">
              {[task.time, task.subtitle].filter(Boolean).join(' · ')}
            </span>
          )}
        </span>
      </button>
      <div className="flex shrink-0 items-center gap-1.5">
        <span className="text-[11px] font-medium text-[#8b817c]">
          {task.done ? t('work.taskDone') : t('work.toDo')}
        </span>
        <button
          type="button"
          onClick={onDelete}
          aria-label={t('common.delete')}
          className="flex h-6 w-6 items-center justify-center rounded-full text-[#b5aba4] hover:text-[#d95c4e] hover:bg-[#efeae4] transition-colors"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </li>
  );
}

export function GlowWorkAgenda() {
  const {
    state,
    toggleWorkTask,
    addWorkTask,
    deleteWorkTask,
  } = useGlowStore();
  const { t, formatDate } = useGlowI18n();

  const [viewMode, setViewMode] = useState<'day' | 'week'>('day');
  const [dayOffset, setDayOffset] = useState(0);
  const [titleInput, setTitleInput] = useState('');
  const [timeInput, setTimeInput] = useState('9:00');
  const [hasTime, setHasTime] = useState(true);
  const [priority, setPriority] = useState<WorkPriority>('medium');

  const dateLabel = formatAgendaDate(dayOffset, formatDate);
  const taskDate = formatAgendaDate(dayOffset, (d) => toGlowDateKey(d));
  const todayKey = toGlowDateKey(GLOW_TODAY);
  const isTodayView = taskDate === todayKey;
  
  // Filter tasks for the selected date:
  // - Today: show tasks from workTasks that have no dueDate (created for today)
  // - Future date: show tasks from next7DaysTasks with matching dueDate
  const tasksForDate = isTodayView
    ? state.workTasks.filter((t) => !t.dueDate)
    : state.next7DaysTasks.filter((t) => t.dueDate === taskDate);
  
  const openCount = tasksForDate.filter((t) => !t.done).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = titleInput.trim();
    if (!trimmed) return;
    const timeToSend = hasTime ? timeInput.trim() : '';
    addWorkTask(trimmed, timeToSend, priority, taskDate);
    setTitleInput('');
    setTimeInput('9:00');
    setHasTime(true);
    setPriority('medium');
  };

  return (
      <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[16px] font-semibold text-[#2b1e20]">{t('work.agenda')}</h2>
          <div className="flex items-center gap-1 rounded-full border border-[#e3dcd5] bg-[#efeae4] p-1">
            {(['day', 'week'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`rounded-full px-3.5 py-1 text-[12px] font-medium transition-all ${
                  viewMode === mode
                    ? 'bg-[#281c1d] text-[#fffcfa] shadow-[0_1px_4px_rgba(40,28,29,0.18)]'
                    : 'text-[#6c625f] hover:text-[#281c1d]'
                }`}
              >
                {t(`work.view${mode.charAt(0).toUpperCase() + mode.slice(1)}` as 'work.viewDay' | 'work.viewWeek')}
              </button>
            ))}
          </div>
        </div>

        {viewMode === 'week' ? (
          <ul className="mt-4 divide-y divide-[#ede7e0]/80">
            {state.weekDays.map((day) => (
              <li
                key={day.id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="text-[12.5px] font-medium text-[#2b1e20]">{day.dayName}</p>
                  <p className="mt-0.5 truncate text-[11px] text-[#a09690]">{day.subtitle}</p>
                </div>
                <div className="flex w-32 shrink-0 items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e5ded6]">
                    <div
                      className="h-full rounded-full bg-[#8ea48b]"
                      style={{ width: `${day.progress}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-[11px] font-medium tabular-nums text-[#8b817c]">
                    {day.progress}%
                  </span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                aria-label={t('common.previousDay')}
                onClick={() => setDayOffset((v) => v - 1)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e3dcd5] bg-[#faf8f5] text-[#6c625f] transition-colors hover:bg-[#efeae4]"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="text-[14px] font-semibold text-[#2b1e20]">{dateLabel}</span>
              <button
                type="button"
                aria-label={t('common.nextDay')}
                onClick={() => setDayOffset((v) => v + 1)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e3dcd5] bg-[#faf8f5] text-[#6c625f] transition-colors hover:bg-[#efeae4]"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <span className="ml-auto text-[12px] font-medium tabular-nums text-[#8b817c]">
                {openCount} open
              </span>
            </div>

            <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder={t('work.taskPlaceholder')}
                  className="min-w-0 flex-1 rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none placeholder:text-[#a09690] focus:border-[#281c1d]"
                />
                <label className="flex items-center gap-1.5 w-20">
                  <input
                    type="checkbox"
                    checked={hasTime}
                    onChange={(e) => setHasTime(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-[#e3dcd5] text-[#281c1d] focus:ring-[#281c1d]"
                  />
                  <Clock className="h-3.5 w-3.5 text-[#8b817c]" />
                </label>
              </div>

              {hasTime && (
                <input
                  type="text"
                  value={timeInput}
                  onChange={(e) => setTimeInput(e.target.value)}
                  placeholder={t('work.timePlaceholder')}
                  className="w-20 rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-2 text-[12.5px] tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
                />
              )}

              <div className="flex flex-wrap items-center gap-1.5">
                {PRIORITY_CHIPS.map((chip) => {
                  const active = priority === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setPriority(chip.id)}
                      className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-medium transition-all ${
                        active
                          ? 'bg-[#281c1d] text-[#fffcfa] shadow-[0_1px_4px_rgba(40,28,29,0.18)]'
                          : 'border border-[#e3dcd5] bg-[#faf8f5] text-[#4a413e] hover:bg-[#efeae4]'
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: chip.dot }}
                      />
                      {t(PRIORITY_KEYS[chip.id])}
                    </button>
                  );
                })}
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#281c1d] py-2.5 text-[13px] font-semibold text-[#fffcfa] transition-transform hover:scale-[1.01]"
              >
                {t('work.addTask')}
              </button>
            </form>

            <p className="mt-4 text-[11px] font-medium uppercase tracking-wider text-[#a09690]">
              Anytime
            </p>
            <ul className="mt-1 divide-y divide-[#ede7e0]/80">
              {tasksForDate.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onToggle={() => toggleWorkTask(task.id)}
                  onDelete={() => deleteWorkTask(task.id)}
                />
              ))}
            </ul>
          </>
        )}
      </section>
  );
}

export function GlowWorkBacklog() {
  const { state, toggleWorkTask, moveCarriedToToday, moveAllCarriedToToday, deleteWorkTask } = useGlowStore();
  const { t } = useGlowI18n();

  return (
      <div className="flex flex-col gap-4">
        <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-[16px] font-semibold text-[#2b1e20]">{t('work.carriedOver')}</h2>
              <span className="rounded-full bg-[#efeae4] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#6c625f]">
                {state.carriedOverTasks.length}
              </span>
            </div>
            <button
              type="button"
              onClick={moveAllCarriedToToday}
              disabled={state.carriedOverTasks.length === 0}
              className="rounded-full border border-[#e3dcd5] bg-[#faf8f5] px-3 py-1.5 text-[11.5px] font-medium text-[#4a413e] transition-colors hover:bg-[#efeae4] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Move all to today
            </button>
          </div>

          {state.carriedOverTasks.length === 0 ? (
            <p className="mt-3 text-[12px] text-[#8b817c]">{t('work.carriedEmpty')}</p>
          ) : (
            <ul className="mt-3 divide-y divide-[#ede7e0]/80">
              {state.carriedOverTasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onToggle={() => toggleWorkTask(task.id)}
                  onDelete={() => deleteWorkTask(task.id)}
                />
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-semibold text-[#2b1e20]">{t('work.next7Days')}</h2>
            <span className="rounded-full bg-[#efeae4] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#6c625f]">
              {state.next7DaysTasks.length}
            </span>
          </div>

          {state.next7DaysTasks.length === 0 ? (
            <p className="mt-3 text-[12px] text-[#8b817c]">{t('work.next7Empty')}</p>
          ) : (
            <ul className="mt-3 divide-y divide-[#ede7e0]/80">
              {state.next7DaysTasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onToggle={() => toggleWorkTask(task.id)}
                  onDelete={() => deleteWorkTask(task.id)}
                />
              ))}
            </ul>
          )}
        </section>
      </div>
  );
}

export function GlowWorkView() {
  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.3fr_1fr]">
      <GlowWorkAgenda />
      <GlowWorkBacklog />
    </div>
  );
}

export function GlowWorkAddButton() {
  const { t } = useGlowI18n();
  return (
    <button
      type="button"
      aria-label={t('work.addTask')}
      onClick={() => {
        const input = document.querySelector<HTMLInputElement>(
          `input[placeholder="${t('work.taskPlaceholder')}"]`,
        );
        input?.focus();
        input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }}
      className="fixed bottom-16 right-5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-[#281c1d] text-[#fffcfa] shadow-[0_4px_14px_rgba(40,28,29,0.28)] transition-transform hover:scale-105 sm:right-8"
    >
      <Plus className="h-5 w-5" />
    </button>
  );
}
