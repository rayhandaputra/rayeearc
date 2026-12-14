import { useState, type ReactNode } from 'react';
import { Check, MoreHorizontal, Plus, X } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useGlowStore } from './glow-context';
import { useGlowI18n } from './glow-i18n';

export function GlowStackView({ children }: { children?: ReactNode }) {
  return <div className="flex flex-col gap-4">{children}</div>;
}

export function GlowUpcomingView() {
  const navigate = useNavigate();
  const { t } = useGlowI18n();
  return (
    <div className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[16px] font-semibold text-[#2b1e20]">{t('today.upcoming')}</h2>
        <button
          type="button"
          onClick={() => navigate('/glow/calendar')}
          className="rounded-xl border border-[#e3dcd5] bg-[#faf8f5] px-3 py-1 text-[11.5px] font-medium text-[#4a413e] transition-colors hover:bg-[#efeae4]"
        >
          Calendar
        </button>
      </div>
      <p className="mt-3 text-[12px] text-[#8b817c]">{t('today.upcomingEmpty')}</p>
    </div>
  );
}

export function GlowRemindersView() {
  const { state, addReminder, toggleReminder } = useGlowStore();
  const { t } = useGlowI18n();
  const [adding, setAdding] = useState(false);
  const [input, setInput] = useState('');

  const openCount = state.reminders.filter((r) => !r.done).length;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    addReminder(trimmed);
    setInput('');
    setAdding(false);
  };

  return (
    <div className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[16px] font-semibold text-[#2b1e20]">{t('today.reminders')}</h2>
        <div className="flex items-center gap-2.5">
          <span className="text-[12px] font-medium tabular-nums text-[#8b817c]">
            {openCount} open
          </span>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            aria-label={t('reminders.add')}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#281c1d] text-[#fffcfa] transition-transform hover:scale-105"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {adding && (
        <form onSubmit={submit} className="mt-3 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('reminders.placeholder')}
            autoFocus
            className="min-w-0 flex-1 rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none focus:border-[#281c1d]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#281c1d] px-3 py-1.5 text-xs font-medium text-[#fffcfa]"
          >
            Add
          </button>
        </form>
      )}

      {state.reminders.length === 0 ? (
        <p className="mt-3 text-[12px] leading-relaxed text-[#8b817c]">{t('today.remindersEmpty')}</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {state.reminders.map((rem) => (
            <li key={rem.id}>
              <button
                type="button"
                onClick={() => toggleReminder(rem.id)}
                className="flex w-full items-center gap-2.5 text-left text-[12.5px]"
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                    rem.done
                      ? 'bg-[#8ea48b] text-white'
                      : 'border border-[#cbc2b9] text-transparent'
                  }`}
                >
                  <Check className="h-2.5 w-2.5 stroke-[2.5]" />
                </span>
                <span
                  className={
                    rem.done
                      ? 'text-[#9b918c] line-through'
                      : 'font-medium text-[#2b1e20]'
                  }
                >
                  {rem.title}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function GlowHabitsView() {
  const { state, toggleHabit, addHabit } = useGlowStore();
  const { t } = useGlowI18n();
  const [adding, setAdding] = useState(false);
  const [input, setInput] = useState('');

  const doneCount = state.habits.filter((h) => h.done).length;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    addHabit(trimmed);
    setInput('');
    setAdding(false);
  };

  return (
    <div className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[16px] font-semibold text-[#2b1e20]">{t('today.habits')}</h2>
        <div className="flex items-center gap-2.5">
          <span className="text-[12px] font-medium tabular-nums text-[#8b817c]">
            {doneCount}/{state.habits.length}
          </span>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            aria-label={t('habits.add')}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#281c1d] text-[#fffcfa] transition-transform hover:scale-105"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {adding && (
        <form onSubmit={submit} className="mt-3 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('habits.placeholder')}
            autoFocus
            className="min-w-0 flex-1 rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none focus:border-[#281c1d]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#281c1d] px-3 py-1.5 text-xs font-medium text-[#fffcfa]"
          >
            Add
          </button>
        </form>
      )}

      <ul className="mt-4 divide-y divide-[#ede7e0]/80">
        {state.habits.map((habit) => (
          <li
            key={habit.id}
            className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
          >
            <button
              type="button"
              onClick={() => toggleHabit(habit.id)}
              className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
            >
              <span
                className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full transition-colors ${
                  habit.done
                    ? 'bg-[#8ea48b] text-white'
                    : 'border border-[#d5cdc5] bg-[#efeae4] text-[#9b918c]'
                }`}
              >
                {habit.done ? (
                  <Check className="h-3 w-3 stroke-[2.5]" />
                ) : (
                  <X className="h-2.5 w-2.5 stroke-[2.5]" />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <p
                  className={`text-[12.5px] leading-snug ${
                    habit.done
                      ? 'text-[#7c726d] line-through decoration-[#a59b96]'
                      : 'font-medium text-[#2b1e20]'
                  }`}
                >
                  {habit.title}
                </p>
                <div className="mt-1.5 flex items-center gap-1">
                  {habit.weekDots.map((filled, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 w-1.5 rounded-full ${
                        filled
                          ? habit.done
                            ? 'bg-[#8ea48b]'
                            : 'bg-[#c99592]'
                          : 'bg-[#ded6ce]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </button>

            <MoreHorizontal className="h-4 w-4 shrink-0 text-[#b5aba4]" />
          </li>
        ))}
      </ul>
    </div>
  );
}
