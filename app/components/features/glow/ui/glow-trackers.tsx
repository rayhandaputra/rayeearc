import { useState } from 'react';
import { Check, MoreHorizontal, Plus } from 'lucide-react';
import { useGlowStore } from './glow-context';
import { useGlowI18n } from './glow-i18n';
import type { GlowKey } from '~/modules/glow/i18n';
import type { MoodOption } from '../types';

const MOOD_KEYS: Record<MoodOption, GlowKey> = {
  Heavy: 'mood.heavy',
  Low: 'mood.low',
  Okay: 'mood.okay',
  Good: 'mood.good',
  Bright: 'mood.bright',
};

function WaterDroplet({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 28"
      className="h-5 w-4 transition-transform hover:scale-110"
      aria-hidden="true"
    >
      <path
        d="M12 2.5C12 2.5 4 11.6 4 17.5C4 21.9 7.6 25.5 12 25.5C16.4 25.5 20 21.9 20 17.5C20 11.6 12 2.5 12 2.5Z"
        fill={filled ? '#7ea9cc' : 'transparent'}
        stroke={filled ? '#7ea9cc' : '#d5cdc5'}
        strokeWidth="1.8"
      />
    </svg>
  );
}

export function GlowTrackersView() {
  const { state, toggleTracker, addTracker, setWater, setMood, setEnergy } =
    useGlowStore();
  const { t } = useGlowI18n();
  const [adding, setAdding] = useState(false);
  const [titleInput, setTitleInput] = useState('');

  const doneCount = state.trackers.filter((t) => t.done).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = titleInput.trim();
    if (!trimmed) return;
    addTracker(trimmed);
    setTitleInput('');
    setAdding(false);
  };

  return (
    <div className="flex flex-col rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[16px] font-semibold text-[#2b1e20]">{t('trackers.title')}</h2>
        <div className="flex items-center gap-2.5">
          <span className="text-[12px] font-medium tabular-nums text-[#8b817c]">
            {doneCount}/{state.trackers.length}
          </span>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            aria-label={t('trackers.add')}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#281c1d] text-[#fffcfa] transition-transform hover:scale-105"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {adding && (
        <form
          onSubmit={handleSubmit}
          className="mt-3 flex gap-2 rounded-2xl border border-[#e2dad1] bg-[#faf8f5] p-2.5"
        >
          <input
            type="text"
            value={titleInput}
            onChange={(e) => setTitleInput(e.target.value)}
            placeholder={t('trackers.placeholder')}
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
        {state.trackers.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-2.5 py-2.5 first:pt-0"
          >
            <button
              type="button"
              onClick={() => toggleTracker(item.id)}
              className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
            >
              <span
                className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full transition-colors ${
                  item.done
                    ? 'bg-[#8ea48b] text-white'
                    : 'border border-[#cbc2b9] bg-transparent text-transparent'
                }`}
              >
                <Check className="h-3 w-3 stroke-[2.5]" />
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className={`text-[12.5px] ${
                    item.done
                      ? 'text-[#7c726d] line-through decoration-[#a59b96]'
                      : 'font-medium text-[#2b1e20]'
                  }`}
                >
                  {item.title}
                </p>
                {item.subtitle && (
                  <p className="text-[11px] text-[#a09690]">{item.subtitle}</p>
                )}
              </div>
            </button>
            <MoreHorizontal className="h-4 w-4 shrink-0 text-[#b5aba4]" />
          </li>
        ))}
      </ul>

      {/* Water */}
      <div className="mt-4 border-t border-[#ede7e0] pt-4">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-[#4a413e]">{t('trackers.water')}</span>
          <span className="flex items-center gap-1.5 text-[11.5px] text-[#8b817c]">
            <span className="tabular-nums">
              {state.waterGlasses} of {state.waterGoal} glasses
            </span>
            <MoreHorizontal className="h-3.5 w-3.5 text-[#b5aba4]" />
          </span>
        </div>
        <div className="mt-2.5 flex items-center gap-2">
          {Array.from({ length: state.waterGoal }).map((_, idx) => {
            const count = idx + 1;
            const filled = count <= state.waterGlasses;
            return (
              <button
                key={count}
                type="button"
                aria-label={t('trackers.setWater', { count })}
                onClick={() => setWater(state.waterGlasses === count ? count - 1 : count)}
                className="cursor-pointer"
              >
                <WaterDroplet filled={filled} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Mood */}
      <div className="mt-5">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-[#4a413e]">{t('trackers.mood')}</span>
          <span className="text-[11.5px] font-medium text-[#8b817c]">{t(MOOD_KEYS[state.mood])}</span>
        </div>
        <div className="mt-2.5 grid grid-cols-5 gap-1.5">
          {state.moodOptions.map((option) => {
            const active = option === state.mood;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setMood(option)}
                className={`rounded-xl py-2 text-[11.5px] font-medium transition-all ${
                  active
                    ? 'bg-[#281c1d] text-[#fffcfa] shadow-[0_2px_6px_rgba(40,28,29,0.18)]'
                    : 'border border-[#e6dfd7] bg-[#faf8f5] text-[#6c625f] hover:bg-[#efeae4]'
                }`}
              >
                {t(MOOD_KEYS[option])}
              </button>
            );
          })}
        </div>
      </div>

      {/* Energy */}
      <div className="mt-5">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-[#4a413e]">{t('trackers.energy')}</span>
          <span className="text-[11.5px] font-medium tabular-nums text-[#8b817c]">
            {state.energy} of 5
          </span>
        </div>
        <div className="mt-2.5 grid grid-cols-5 gap-1.5">
          {[1, 2, 3, 4, 5].map((level) => {
            const active = level === state.energy;
            return (
              <button
                key={level}
                type="button"
                onClick={() => setEnergy(level)}
                className={`rounded-xl py-2 text-[12px] font-semibold tabular-nums transition-all ${
                  active
                    ? 'bg-[#281c1d] text-[#fffcfa] shadow-[0_2px_6px_rgba(40,28,29,0.18)]'
                    : 'border border-[#e6dfd7] bg-[#faf8f5] text-[#6c625f] hover:bg-[#efeae4]'
                }`}
              >
                {level}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
