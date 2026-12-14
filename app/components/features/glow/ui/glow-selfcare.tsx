import { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { GLOW_TODAY, toGlowDateKey, useGlowStore } from './glow-context';
import { useGlowI18n } from './glow-i18n';

export function GlowSelfCareView() {
  const {
    state,
    toggleSelfCareStep,
    addSelfCareStep,
    setSelfCareDayTag,
  } = useGlowStore();
  const { t, formatDate } = useGlowI18n();

  const [view, setView] = useState<'routine' | 'products'>('routine');
  const [selectedDayKey, setSelectedDayKey] = useState(toGlowDateKey(GLOW_TODAY));
  const [weekOffset, setWeekOffset] = useState(0);
  const [renaming, setRenaming] = useState(false);
  const [renameInput, setRenameInput] = useState('');
  const [addingRoutineId, setAddingRoutineId] = useState<string | null>(null);
  const [stepTitle, setStepTitle] = useState('');
  const [stepNote, setStepNote] = useState('');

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
        isToday: key === toGlowDateKey(GLOW_TODAY),
      };
    });
  }, [weekOffset]);

  const selectedDate = new Date(`${selectedDayKey}T00:00:00`);
  const selectedDayLabel = formatDate(selectedDate, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
  const selectedTag = state.selfCareDayTags[selectedDayKey];
  const totalSteps = state.selfCareRoutines.reduce((sum, r) => sum + r.steps.length, 0);
  const toBuyCount = state.selfCareRoutines.reduce(
    (sum, r) => sum + r.steps.filter((s) => s.toBuy).length,
    0,
  );

  const weekLabel = () => {
    const start = new Date(weekDays[0].key);
    const end = new Date(weekDays[6].key);
    const fmt = (d: Date) => formatDate(d, { month: 'short', day: 'numeric' });
    return `${fmt(start)} – ${fmt(end)}`;
  };

  const submitRename = () => {
    setSelfCareDayTag(selectedDayKey, renameInput);
    setRenaming(false);
    setRenameInput('');
  };

  const submitStep = (routineId: string) => {
    const trimmed = stepTitle.trim();
    if (!trimmed) {
      setAddingRoutineId(null);
      return;
    }
    addSelfCareStep(routineId, trimmed, stepNote.trim());
    setStepTitle('');
    setStepNote('');
    setAddingRoutineId(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-center">
        <div className="flex items-center gap-1 rounded-full border border-[#e3dcd5] bg-[#f7f4f1] p-1 shadow-[0_2px_8px_rgba(40,28,29,0.05)]">
          {(['routine', 'products'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setView(mode)}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[12.5px] font-medium capitalize transition-all ${
                view === mode
                  ? 'bg-[#281c1d] text-[#fffcfa] shadow-[0_1px_4px_rgba(40,28,29,0.18)]'
                  : 'text-[#6c625f] hover:text-[#281c1d]'
              }`}
            >
              {mode}
              {mode === 'products' && (
                <span
                  className={`rounded-full px-1.5 text-[10.5px] font-semibold tabular-nums ${
                    view === 'products' ? 'bg-[#4a3a3c] text-[#fffcfa]' : 'bg-[#efeae4] text-[#6c625f]'
                  }`}
                >
                  {totalSteps}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {view === 'products' ? (
        <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
          <h2 className="text-[16px] font-semibold text-[#2b1e20]">
            All products
            <span className="ml-2 text-[12px] font-medium text-[#8b817c]">
              {totalSteps} · {toBuyCount} to buy
            </span>
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
            {state.selfCareRoutines.map((routine) => (
              <div key={routine.id}>
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#a09690]">
                  {routine.title}
                </p>
                <ul className="mt-1.5 divide-y divide-[#ede7e0]/80">
                  {routine.steps.map((step) => (
                    <li key={step.id} className="flex items-start justify-between gap-2 py-2 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-medium text-[#2b1e20]">
                          {step.title}
                        </p>
                        {step.note && (
                          <p className="mt-0.5 truncate text-[10.5px] text-[#a09690]">{step.note}</p>
                        )}
                      </div>
                      {step.toBuy && (
                        <span className="shrink-0 rounded-md bg-[#d97736] px-1.5 py-0.5 text-[9.5px] font-semibold text-white">
                          To buy
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[20px] font-semibold text-[#2b1e20]">{selectedDayLabel}</h1>
            {renaming ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitRename();
                }}
              >
                <input
                  type="text"
                  value={renameInput}
                  onChange={(e) => setRenameInput(e.target.value)}
                  onBlur={submitRename}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setRenaming(false);
                  }}
                  placeholder={t('selfCare.dayTag')}
                  autoFocus
                  className="w-44 rounded-lg border border-[#dfd7cf] bg-white px-2 py-1 text-[11.5px] text-[#2b1e20] outline-none focus:border-[#281c1d]"
                />
              </form>
            ) : (
              <>
                {selectedTag && (
                  <span className="text-[12px] font-medium text-[#a09690]">{selectedTag}</span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setRenameInput(selectedTag ?? '');
                    setRenaming(true);
                  }}
                  className="rounded-full border border-[#e3dcd5] bg-[#faf8f5] px-2.5 py-1 text-[11px] font-medium text-[#4a413e] transition-colors hover:bg-[#efeae4]"
                >
                  Rename day
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous week"
              onClick={() => setWeekOffset((v) => v - 1)}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e3dcd5] bg-[#faf8f5] text-[#6c625f] transition-colors hover:bg-[#efeae4]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="text-[12px] font-medium tabular-nums text-[#6c625f]">
              {weekLabel()}
            </span>
            <button
              type="button"
              aria-label="Next week"
              onClick={() => setWeekOffset((v) => v + 1)}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e3dcd5] bg-[#faf8f5] text-[#6c625f] transition-colors hover:bg-[#efeae4]"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setWeekOffset(0);
                setSelectedDayKey(toGlowDateKey(GLOW_TODAY));
              }}
              className="rounded-full border border-[#e3dcd5] bg-[#faf8f5] px-3 py-1 text-[11.5px] font-medium text-[#4a413e] transition-colors hover:bg-[#efeae4]"
            >
              {t('nav.today')}
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {weekDays.map((day) => {
              const active = day.key === selectedDayKey;
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => setSelectedDayKey(day.key)}
                  className={`flex flex-col items-center gap-1.5 rounded-2xl border px-2 py-3 transition-all ${
                    active
                      ? 'border-transparent bg-[#281c1d] text-[#fffcfa] shadow-[0_3px_10px_rgba(40,28,29,0.2)]'
                      : 'border-[#e5ded6] bg-[#f7f4f1] hover:bg-[#efeae4]'
                  }`}
                >
                  <span
                    className={`text-[10.5px] font-medium ${
                      active ? 'text-[#cfc3b8]' : 'text-[#a09690]'
                    }`}
                  >
                    {day.dayShort}
                  </span>
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-[12px] font-semibold ${
                      active
                        ? 'border border-[#cfc3b8] text-[#fffcfa]'
                        : 'border border-[#d5cdc5] text-[#4a413e]'
                    }`}
                  >
                    {day.dayNum}
                  </span>
                  <span
                    className={`line-clamp-2 min-h-[24px] text-center text-[9.5px] leading-tight ${
                      active ? 'text-[#cfc3b8]' : 'text-[#a09690]'
                    }`}
                  >
                    {state.selfCareDayTags[day.key] ?? '—'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
            {state.selfCareRoutines.map((routine) => {
              const done = routine.steps.filter((s) => s.doneOn.includes(selectedDayKey)).length;
              return (
                <section
                  key={routine.id}
                  className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="flex items-center gap-1.5 text-[15px] font-semibold text-[#2b1e20]">
                      <span className="h-2 w-2 rounded-full bg-[#d95c4e]" />
                      {routine.title}
                    </h2>
                    <span className="text-[12px] font-medium tabular-nums text-[#8b817c]">
                      {done}/{routine.steps.length}
                    </span>
                  </div>

                  <ul className="mt-3 divide-y divide-[#ede7e0]/80">
                    {routine.steps.map((step) => {
                      const isDone = step.doneOn.includes(selectedDayKey);
                      return (
                        <li
                          key={step.id}
                          className="flex items-start justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                        >
                          <button
                            type="button"
                            onClick={() => toggleSelfCareStep(routine.id, step.id, selectedDayKey)}
                            className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                          >
                            <span
                              className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full transition-colors ${
                                isDone
                                  ? 'bg-[#8ea48b] text-white'
                                  : 'border border-[#cbc2b9] text-transparent hover:border-[#8ea48b]'
                              }`}
                            >
                              <Check className="h-3 w-3 stroke-[2.5]" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`text-[12.5px] ${
                                    isDone
                                      ? 'text-[#7c726d] line-through decoration-[#a59b96]'
                                      : 'font-medium text-[#2b1e20]'
                                  }`}
                                >
                                  {step.title}
                                </span>
                                {step.toBuy && (
                                  <span className="rounded-md bg-[#d97736] px-1.5 py-0.5 text-[9.5px] font-semibold text-white">
                                    To buy
                                  </span>
                                )}
                              </span>
                              {step.note && (
                                <span className="mt-0.5 block truncate text-[10.5px] text-[#a09690]">
                                  {step.note}
                                </span>
                              )}
                            </span>
                          </button>
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#b5aba4]">
                            <ArrowLeftRight className="h-3.5 w-3.5" />
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  {addingRoutineId === routine.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        submitStep(routine.id);
                      }}
                      className="mt-3 flex flex-col gap-2 rounded-2xl border border-[#e2dad1] bg-[#faf8f5] p-3"
                    >
                      <input
                        type="text"
                        value={stepTitle}
                        onChange={(e) => setStepTitle(e.target.value)}
                        placeholder={t('selfCare.stepTitle')}
                        autoFocus
                        className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none focus:border-[#281c1d]"
                      />
                      <input
                        type="text"
                        value={stepNote}
                        onChange={(e) => setStepNote(e.target.value)}
                        placeholder={t('selfCare.noteOptional')}
                        className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none focus:border-[#281c1d]"
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setAddingRoutineId(null)}
                          className="rounded-lg px-2.5 py-1 text-xs font-medium text-[#7b706b] hover:bg-[#ece6e0]"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="rounded-lg bg-[#281c1d] px-3 py-1 text-xs font-medium text-[#fffcfa]"
                        >
                          Add
                        </button>
                      </div>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAddingRoutineId(routine.id)}
                      className="mt-3 w-full text-left text-[11.5px] font-medium text-[#a09690] transition-colors hover:text-[#281c1d]"
                    >
                      + {t('selfCare.addStep')}
                    </button>
                  )}
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export function GlowSelfCareAddButton() {
  return (
    <button
      type="button"
      aria-label="Add self-care step"
      onClick={() => {
        const input = document.querySelector<HTMLInputElement>('input[placeholder="Step title..."]');
        if (input) {
          input.focus();
          input.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        const addButtons = document.querySelectorAll<HTMLButtonElement>('main button');
        const target = Array.from(addButtons).find((b) => b.textContent === '+ Add step');
        target?.click();
      }}
      className="fixed bottom-16 right-5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-[#281c1d] text-[#fffcfa] shadow-[0_4px_14px_rgba(40,28,29,0.28)] transition-transform hover:scale-105 sm:right-8"
    >
      <Plus className="h-5 w-5" />
    </button>
  );
}
