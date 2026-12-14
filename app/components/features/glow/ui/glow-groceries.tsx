import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, MoreHorizontal, Plus } from 'lucide-react';
import type { GlowKey } from '~/modules/glow/i18n';
import type { MealSlotId } from '../types';
import { GLOW_TODAY, toGlowDateKey, useGlowStore } from './glow-context';
import { useGlowI18n } from './glow-i18n';

const MEAL_SLOT_KEYS: Record<MealSlotId, GlowKey> = {
  firstMeal: 'meal.first',
  lunch: 'meal.lunch',
  dinner: 'meal.dinner',
};

function weekStartOf(offset: number) {
  const start = new Date(GLOW_TODAY);
  start.setDate(start.getDate() + offset * 7);
  return start;
}

function weekLabel(
  start: Date,
  formatDate: (date: Date, opts?: Intl.DateTimeFormatOptions) => string,
) {
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return `${formatDate(start, { month: 'short', day: 'numeric' })} – ${formatDate(end, { month: 'short', day: 'numeric' })}`;
}

export function GlowGroceriesBoard() {
  const {
    state,
    addGroceryList,
    addGroceryItem,
    toggleGroceryItem,
  } = useGlowStore();
  const { t } = useGlowI18n();

  const [selectedListId, setSelectedListId] = useState(state.groceryLists[0]?.id ?? '');
  const [addingList, setAddingList] = useState(false);
  const [listTitle, setListTitle] = useState('');
  const [listSubtitle, setListSubtitle] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemQty, setItemQty] = useState('');

  const selectedList =
    state.groceryLists.find((l) => l.id === selectedListId) ?? state.groceryLists[0];
  const gotCount = selectedList?.items.filter((i) => i.done).length ?? 0;

  const submitList = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = listTitle.trim();
    if (!trimmed) return;
    addGroceryList(trimmed, listSubtitle.trim());
    setListTitle('');
    setListSubtitle('');
    setAddingList(false);
  };

  const submitItem = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = itemName.trim();
    if (!trimmed || !selectedList) return;
    addGroceryItem(selectedList.id, trimmed, itemQty.trim());
    setItemName('');
    setItemQty('');
  };

  return (
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[300px_1fr]">
        <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-[#2b1e20]">{t('groceries.lists')}</h2>
            <button
              type="button"
              onClick={() => setAddingList((v) => !v)}
              aria-label={t('groceries.addList')}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-[#281c1d] text-[#fffcfa] transition-transform hover:scale-105"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          {addingList && (
            <form onSubmit={submitList} className="mt-3 flex flex-col gap-2 rounded-2xl border border-[#e2dad1] bg-[#faf8f5] p-3">
              <input
                type="text"
                value={listTitle}
                onChange={(e) => setListTitle(e.target.value)}
                placeholder={t('groceries.titlePlaceholder')}
                autoFocus
                className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none focus:border-[#281c1d]"
              />
              <input
                type="text"
                value={listSubtitle}
                onChange={(e) => setListSubtitle(e.target.value)}
                placeholder={t('groceries.notePlaceholder')}
                className="rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-1.5 text-xs text-[#2b1e20] outline-none focus:border-[#281c1d]"
              />
              <div className="flex justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setAddingList(false)}
                  className="rounded-lg px-2.5 py-1 text-xs font-medium text-[#7b706b] hover:bg-[#ece6e0]"
                >
                  Cancel
                </button>
                <button type="submit" className="rounded-lg bg-[#281c1d] px-3 py-1 text-xs font-medium text-[#fffcfa]">
                  Add
                </button>
              </div>
            </form>
          )}

          <ul className="mt-3 flex flex-col gap-2">
            {state.groceryLists.map((list) => {
              const active = list.id === selectedList?.id;
              const done = list.items.filter((i) => i.done).length;
              return (
                <li key={list.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedListId(list.id)}
                    className={`w-full rounded-2xl px-3.5 py-3 text-left transition-colors ${
                      active
                        ? 'bg-[#281c1d] text-[#fffcfa] shadow-[0_2px_8px_rgba(40,28,29,0.18)]'
                        : 'bg-[#faf8f5] text-[#2b1e20] hover:bg-[#efeae4]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12.5px] font-semibold">{list.title}</span>
                      <span
                        className={`text-[11px] font-medium tabular-nums ${
                          active ? 'text-[#cfc3b8]' : 'text-[#8b817c]'
                        }`}
                      >
                        {done}/{list.items.length}
                      </span>
                    </div>
                    {list.subtitle && (
                      <p
                        className={`mt-0.5 truncate text-[11.5px] ${
                          active ? 'text-[#cfc3b8]' : 'text-[#a09690]'
                        }`}
                      >
                        {list.subtitle}
                      </p>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {selectedList && (
          <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[20px] font-semibold text-[#2b1e20]">{selectedList.title}</h2>
                {selectedList.subtitle && (
                  <p className="mt-0.5 text-[12px] text-[#a09690]">{selectedList.subtitle}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-medium tabular-nums text-[#8b817c]">
                  {gotCount}/{selectedList.items.length} got
                </span>
                <MoreHorizontal className="h-4 w-4 text-[#b5aba4]" />
              </div>
            </div>

            <form onSubmit={submitItem} className="mt-4 flex gap-2">
              <input
                id="glow-grocery-item-input"
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder={t('groceries.addItem')}
                className="min-w-0 flex-1 rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[12.5px] text-[#2b1e20] outline-none placeholder:text-[#a09690] focus:border-[#281c1d]"
              />
              <input
                type="text"
                value={itemQty}
                onChange={(e) => setItemQty(e.target.value)}
                placeholder={t('groceries.qty')}
                className="w-16 rounded-xl border border-[#dfd7cf] bg-white px-2.5 py-2 text-[12.5px] tabular-nums text-[#2b1e20] outline-none focus:border-[#281c1d]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#281c1d] px-4 py-2 text-[12.5px] font-semibold text-[#fffcfa] transition-transform hover:scale-[1.02]"
              >
                Add
              </button>
            </form>

            <ul className="mt-3 divide-y divide-[#ede7e0]/80">
              {selectedList.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2.5 py-2.5 first:pt-0 last:pb-0"
                >
                  <button
                    type="button"
                    onClick={() => toggleGroceryItem(selectedList.id, item.id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    <span
                      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full transition-colors ${
                        item.done
                          ? 'bg-[#8ea48b] text-white'
                          : 'border border-[#cbc2b9] text-transparent hover:border-[#8ea48b]'
                      }`}
                    >
                      <Check className="h-3 w-3 stroke-[2.5]" />
                    </span>
                    <span className="min-w-0">
                      <span
                        className={`block text-[12.5px] ${
                          item.done
                            ? 'text-[#7c726d] line-through decoration-[#a59b96]'
                            : 'font-medium text-[#2b1e20]'
                        }`}
                      >
                        {item.name}
                      </span>
                      {item.qty && (
                        <span className="block text-[11px] text-[#a09690]">{item.qty}</span>
                      )}
                    </span>
                  </button>
                  <MoreHorizontal className="h-4 w-4 shrink-0 text-[#b5aba4]" />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
  );
}

export function GlowWeeklyMeals() {
  const { state, setMeal, addExtraMeal, copyLastWeekMeals } = useGlowStore();
  const { t, formatDate } = useGlowI18n();
  const [weekOffset, setWeekOffset] = useState(0);
  const [editing, setEditing] = useState<{ dayKey: string; slot: MealSlotId | 'extra' } | null>(null);
  const [mealInput, setMealInput] = useState('');

  const weekStart = weekStartOf(weekOffset);
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + i);
    const key = toGlowDateKey(date);
    return {
      key,
      dayShort: formatDate(date, { weekday: 'short' }),
      dayNum: date.getDate(),
      isToday: key === toGlowDateKey(GLOW_TODAY),
    };
  });

  const submitMeal = (dayKey: string, slot: MealSlotId | 'extra') => {
    const trimmed = mealInput.trim();
    if (trimmed) {
      if (slot === 'extra') addExtraMeal(dayKey, trimmed);
      else setMeal(dayKey, slot, trimmed);
    }
    setEditing(null);
    setMealInput('');
  };

  const renderSlot = (dayKey: string, slot: MealSlotId) => {
    const value = state.mealPlan[dayKey]?.[slot];
    const isEditing = editing?.dayKey === dayKey && editing.slot === slot;
    if (isEditing) {
      return (
        <input
          type="text"
          value={mealInput}
          onChange={(e) => setMealInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setEditing(null);
          }}
          onBlur={() => submitMeal(dayKey, slot)}
          placeholder={t(MEAL_SLOT_KEYS[slot])}
          autoFocus
          className="w-full rounded-lg border border-[#dfd7cf] bg-white px-1.5 py-1 text-[10.5px] text-[#2b1e20] outline-none focus:border-[#281c1d]"
        />
      );
    }
    return (
      <button
        type="button"
        onClick={() => {
          setEditing({ dayKey, slot });
          setMealInput('');
        }}
        className={`w-full rounded-lg px-2 py-1 text-left text-[10.5px] transition-colors ${
          value
            ? 'bg-[#efeae4] font-medium text-[#2b1e20] hover:bg-[#e5ded6]'
            : 'text-[#a09690] hover:bg-[#efeae4]'
        }`}
      >
        {value ?? t('groceries.tapToPlan')}
      </button>
    );
  };

  return (
      <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-5 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
        <h2 className="text-[16px] font-semibold text-[#2b1e20]">{t('groceries.mealsThisWeek')}</h2>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={t('common.previousWeek')}
              onClick={() => setWeekOffset((v) => v - 1)}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e3dcd5] bg-[#faf8f5] text-[#6c625f] transition-colors hover:bg-[#efeae4]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="text-[12.5px] font-semibold tabular-nums text-[#2b1e20]">
              {weekLabel(weekStartOf(weekOffset), formatDate)}
            </span>
            <button
              type="button"
              aria-label={t('common.nextWeek')}
              onClick={() => setWeekOffset((v) => v + 1)}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e3dcd5] bg-[#faf8f5] text-[#6c625f] transition-colors hover:bg-[#efeae4]"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => copyLastWeekMeals(weekDays[0].key)}
            className="rounded-full border border-[#e3dcd5] bg-[#faf8f5] px-3.5 py-1.5 text-[11.5px] font-medium text-[#4a413e] transition-colors hover:bg-[#efeae4]"
          >
            Copy last week
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {weekDays.map((day) => {
            const plan = state.mealPlan[day.key];
            return (
              <div
                key={day.key}
                className={`flex flex-col gap-1.5 rounded-2xl border p-2.5 ${
                  day.isToday
                    ? 'border-[#281c1d] bg-[#faf8f5]'
                    : 'border-[#e5ded6] bg-[#f2ede7]'
                }`}
              >
                <div className="flex items-center justify-between px-0.5">
                  <span className="text-[11px] font-semibold text-[#4a413e]">{day.dayShort}</span>
                  <span className="text-[10.5px] font-medium tabular-nums text-[#a09690]">
                    {day.dayNum}
                  </span>
                </div>

                {(Object.keys(MEAL_SLOT_KEYS) as MealSlotId[]).map((slot) => (
                  <div key={slot}>
                    <p className="px-0.5 text-[9.5px] font-medium uppercase tracking-wide text-[#a09690]">
                      {t(MEAL_SLOT_KEYS[slot])}
                    </p>
                    {renderSlot(day.key, slot)}
                  </div>
                ))}

                {plan?.extras?.map((extra, idx) => (
                  <p
                    key={idx}
                    className="truncate rounded-lg bg-[#efeae4] px-2 py-1 text-[10.5px] font-medium text-[#2b1e20]"
                  >
                    {extra}
                  </p>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    setEditing({ dayKey: day.key, slot: 'extra' });
                    setMealInput('');
                  }}
                  className="mt-auto px-0.5 pt-1 text-left text-[10px] font-medium text-[#a09690] transition-colors hover:text-[#281c1d]"
                >
                  + Meal
                </button>

                {editing?.dayKey === day.key && editing.slot === 'extra' && (
                  <input
                    type="text"
                    value={mealInput}
                    onChange={(e) => setMealInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setEditing(null);
                    }}
                    onBlur={() => submitMeal(day.key, 'extra')}
                    placeholder={t('groceries.mealPlaceholder')}
                    autoFocus
                    className="rounded-lg border border-[#dfd7cf] bg-white px-1.5 py-1 text-[10.5px] text-[#2b1e20] outline-none focus:border-[#281c1d]"
                  />
                )}
              </div>
            );
          })}
        </div>
      </section>
  );
}

export function GlowGroceriesView() {
  return (
    <div className="flex flex-col gap-4">
      <GlowGroceriesBoard />
      <GlowWeeklyMeals />
    </div>
  );
}

export function GlowGroceriesAddButton() {
  const { t } = useGlowI18n();

  return (
    <button
      type="button"
      aria-label={t('groceries.addGroceryItem')}
      onClick={() => {
        const input = document.querySelector<HTMLInputElement>('#glow-grocery-item-input');
        input?.focus();
        input?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }}
      className="fixed bottom-16 right-5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-[#281c1d] text-[#fffcfa] shadow-[0_4px_14px_rgba(40,28,29,0.28)] transition-transform hover:scale-105 sm:right-8"
    >
      <Plus className="h-5 w-5" />
    </button>
  );
}
