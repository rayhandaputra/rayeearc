import { useState } from 'react';
import { Check, MoreHorizontal, Plus } from 'lucide-react';
import { useGlowStore } from './glow-context';
import { useGlowI18n } from './glow-i18n';

export function GlowScheduleView() {
  const { state, toggleSchedule, addSchedule } = useGlowStore();
  const { t } = useGlowI18n();
  const [adding, setAdding] = useState(false);
  const [timeInput, setTimeInput] = useState('4:00 pm');
  const [titleInput, setTitleInput] = useState('');

  const items = state.schedule;
  const doneCount = items.filter((i) => i.done).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = titleInput.trim();
    if (!trimmed) return;
    addSchedule(timeInput.trim() || '5:00 pm', trimmed);
    setTitleInput('');
    setAdding(false);
  };

  return (
    <div className="flex flex-col rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[16px] font-semibold text-[#2b1e20]">{t('schedule.title')}</h2>
        <div className="flex items-center gap-2.5">
          <span className="text-[12px] font-medium tabular-nums text-[#8b817c]">
            {doneCount}/{items.length}
          </span>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            aria-label={t('schedule.add')}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#281c1d] text-[#fffcfa] transition-transform hover:scale-105"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {adding && (
        <form
          onSubmit={handleSubmit}
          className="mt-3 flex flex-col gap-2 rounded-2xl border border-[#e2dad1] bg-[#faf8f5] p-3"
        >
          <div className="flex gap-2">
            <input
              type="text"
              value={timeInput}
              onChange={(e) => setTimeInput(e.target.value)}
              placeholder={t('schedule.timePlaceholder')}
              className="w-24 rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none focus:border-[#281c1d]"
            />
            <input
              type="text"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder={t('schedule.titlePlaceholder')}
              autoFocus
              className="min-w-0 flex-1 rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none focus:border-[#281c1d]"
            />
          </div>
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setAdding(false)}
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
      )}

      <ul className="mt-4 divide-y divide-[#ede7e0]/80">
        {items.map((item) => (
          <li
            key={item.id}
            className="group flex items-start justify-between gap-2.5 py-2.5 first:pt-0 last:pb-0"
          >
            <button
              type="button"
              onClick={() => toggleSchedule(item.id)}
              className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
            >
              <span
                className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full transition-colors ${
                  item.done
                    ? 'bg-[#8ea48b] text-white'
                    : 'border border-[#cbc2b9] bg-transparent text-transparent hover:border-[#8ea48b]'
                }`}
              >
                <Check className="h-3 w-3 stroke-[2.5]" />
              </span>

              <span className="w-[54px] shrink-0 pt-0.5 text-[11.5px] font-medium tabular-nums text-[#968c87]">
                {item.time}
              </span>

              <div className="min-w-0 flex-1">
                <p
                  className={`text-[12.5px] leading-snug ${
                    item.done
                      ? 'text-[#7c726d] line-through decoration-[#a59b96]'
                      : 'font-medium text-[#2b1e20]'
                  }`}
                >
                  {item.title}
                </p>
                {item.subtitle && (
                  <p className="mt-0.5 text-[11px] text-[#a09690]">{item.subtitle}</p>
                )}
              </div>
            </button>

            <button
              type="button"
              aria-label={t('schedule.options')}
              className="mt-0.5 shrink-0 text-[#b5aba4] opacity-70 transition-opacity hover:text-[#4a413e] group-hover:opacity-100"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
