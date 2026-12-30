import { createContext, useContext, useEffect, useState, type ReactNode, type Dispatch, type SetStateAction } from 'react';
import { glowApi } from '~/modules/glow/api';
import { glowIntlLocale } from '~/modules/glow/i18n';
import type {
  GlowInitialPayload,
  MealSlotId,
  MoneyCategoryId,
  MoodOption,
  WorkPriority,
} from '../types';

export const GLOW_TODAY = new Date();

export function toGlowDateKey(date: Date) {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, '0');
  const d = `${date.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
}

interface GlowContextValue {
  state: GlowInitialPayload;
  setState: Dispatch<SetStateAction<GlowInitialPayload>>;
  setSelectedDay: (id: string) => void;
  toggleLocale: () => void;
  toggleDark: () => void;
  toggleSchedule: (id: string) => void;
  addSchedule: (time: string, title: string) => void;
  toggleTracker: (id: string) => void;
  addTracker: (title: string) => void;
  setWater: (count: number) => void;
  setMood: (mood: MoodOption) => void;
  setEnergy: (level: number) => void;
  toggleHabit: (id: string) => void;
  addHabit: (title: string) => void;
  addReminder: (title: string) => void;
  toggleReminder: (id: string) => void;
  toggleWorkTask: (id: string) => void;
  addWorkTask: (title: string, time: string, priority: WorkPriority, date?: string) => void;
  deleteWorkTask: (id: string) => void;
  moveCarriedToToday: (id: string) => void;
  moveAllCarriedToToday: () => void;
  addCalendarEvent: (date: string, title: string) => void;
  addGroceryList: (title: string, subtitle: string) => void;
  addGroceryItem: (listId: string, name: string, qty: string) => void;
  toggleGroceryItem: (listId: string, itemId: string) => void;
  setMeal: (dateKey: string, slot: MealSlotId, value: string) => void;
  addExtraMeal: (dateKey: string, value: string) => void;
  copyLastWeekMeals: (weekStartKey: string) => void;
  toggleSelfCareStep: (routineId: string, stepId: string, dateKey: string) => void;
  addSelfCareStep: (routineId: string, title: string, note: string) => void;
  setSelfCareDayTag: (dateKey: string, tag: string) => void;
  addWorkout: (dateKey: string, activity: string, time: string, lengthMin: number) => void;
  toggleWorkout: (id: string) => void;
  setWorkoutNote: (id: string, note: string) => void;
  addNotebookPage: (category?: string, groupId?: string | null) => void;
  saveNotebookPage: (
    id: string,
    patch: {
      category?: string;
      group_id?: string | null;
      title?: string;
      content?: string;
      updatedAt?: string;
    },
  ) => void;
  deleteNotebookPage: (id: string) => void;
  deleteNotebookSection: (sectionName: string) => void;
  addNotebookGroup: (section: string, name: string, parentId?: string | null) => void;
  updateNotebookGroup: (
    id: string,
    patch: { section?: string; parent_id?: string | null; name?: string; sort_order?: number },
  ) => void;
  deleteNotebookGroup: (id: string, mode?: 'promote' | 'cascade') => void;
  reorderNotebookGroup: (groupId: string, direction: 'up' | 'down') => void;
  reorderNotebookPage: (pageId: string, direction: 'up' | 'down') => void;
  addMoneyExpense: (
    amount: number,
    note: string,
    date: string,
    category: MoneyCategoryId,
  ) => void;
  addMoneyBill: (
    title: string,
    amount: number,
    category: MoneyCategoryId,
    dueDate: string,
  ) => void;
  addMoneyIncome: (source: string, amount: number, date: string) => void;
}

const PRIORITY_DOT_COLORS: Record<WorkPriority, string> = {
  high: '#d95c4e',
  medium: '#d97736',
  low: '#8b817c',
  none: '#c3bab2',
};

const GlowContext = createContext<GlowContextValue | null>(null);

export function GlowProvider({
  initial,
  children,
}: {
  initial: GlowInitialPayload;
  children: ReactNode;
}) {
  const [state, setState] = useState<GlowInitialPayload>(initial);

  useEffect(() => {
    setState(initial);
  }, [initial]);

  const value: GlowContextValue = {
    state,
    setState,
    setSelectedDay: (selectedDayId) => {
      setState((prev) => ({ ...prev, selectedDayId }));
      void glowApi.today.updatePreferences({ selected_day_id: selectedDayId });
    },
    toggleLocale: () =>
      setState((prev) => {
        const locale = prev.locale === 'EN' ? 'ID' : 'EN';
        void glowApi.today.updatePreferences({ locale });
        return { ...prev, locale };
      }),
    toggleDark: () =>
      setState((prev) => {
        const isDark = !prev.isDark;
        void glowApi.today.updatePreferences({ is_dark: isDark });
        return { ...prev, isDark };
      }),
    toggleSchedule: (id) =>
      setState((prev) => ({
        ...prev,
        schedule: prev.schedule.map((item) => {
          if (item.id !== id) return item;
          const done = !item.done;
          void glowApi.today.updateSchedule(id, { done });
          return { ...item, done };
        }),
      })),
    addSchedule: (time, title) => {
      const tempId = `s-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        schedule: [...prev.schedule, { id: tempId, time, title, done: false }],
      }));
      void glowApi.today.createSchedule({ time, title }).then((created) => {
        if (!created?.id) return;
        setState((prev) => ({
          ...prev,
          schedule: prev.schedule.map((item) =>
            item.id === tempId ? { ...item, id: created.id } : item,
          ),
        }));
      });
    },
    toggleTracker: (id) =>
      setState((prev) => ({
        ...prev,
        trackers: prev.trackers.map((item) => {
          if (item.id !== id) return item;
          const done = !item.done;
          void glowApi.today.updateTracker(id, { done });
          return { ...item, done };
        }),
      })),
    addTracker: (title) => {
      const tempId = `t-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        trackers: [...prev.trackers, { id: tempId, title, done: false }],
      }));
      void glowApi.today.createTracker({ title }).then((created) => {
        if (!created?.id) return;
        setState((prev) => ({
          ...prev,
          trackers: prev.trackers.map((item) =>
            item.id === tempId ? { ...item, id: created.id } : item,
          ),
        }));
      });
    },
    setWater: (waterGlasses) => {
      setState((prev) => ({ ...prev, waterGlasses }));
      void glowApi.today.upsertDailyLog({ water_glasses: waterGlasses });
    },
    setMood: (mood) => {
      setState((prev) => ({ ...prev, mood }));
      void glowApi.today.upsertDailyLog({ mood });
    },
    setEnergy: (energy) => {
      setState((prev) => ({ ...prev, energy }));
      void glowApi.today.upsertDailyLog({ energy });
    },
    toggleHabit: (id) =>
      setState((prev) => ({
        ...prev,
        habits: prev.habits.map((item) => {
          if (item.id !== id) return item;
          const done = !item.done;
          void glowApi.today.updateHabit(id, { done });
          return { ...item, done };
        }),
      })),
    addHabit: (title) => {
      const tempId = `h-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        habits: [
          ...prev.habits,
          {
            id: tempId,
            title,
            done: false,
            weekDots: [false, false, false, false, false, false, false],
          },
        ],
      }));
      void glowApi.today.createHabit({ title }).then((created) => {
        if (!created?.id) return;
        setState((prev) => ({
          ...prev,
          habits: prev.habits.map((item) =>
            item.id === tempId ? { ...item, id: created.id } : item,
          ),
        }));
      });
    },
    addReminder: (title) => {
      const tempId = `r-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        reminders: [...prev.reminders, { id: tempId, title, done: false }],
      }));
      void glowApi.today.createReminder({ title }).then((created) => {
        if (!created?.id) return;
        setState((prev) => ({
          ...prev,
          reminders: prev.reminders.map((item) =>
            item.id === tempId ? { ...item, id: created.id } : item,
          ),
        }));
      });
    },
    toggleReminder: (id) =>
      setState((prev) => ({
        ...prev,
        reminders: prev.reminders.map((item) => {
          if (item.id !== id) return item;
          const done = !item.done;
          void glowApi.today.updateReminder(id, { done });
          return { ...item, done };
        }),
      })),
    toggleWorkTask: (id) =>
      setState((prev) => ({
        ...prev,
        workTasks: prev.workTasks.map((item) => {
          if (item.id !== id) return item;
          const done = !item.done;
          void glowApi.work.updateTask(id, { done });
          return { ...item, done };
        }),
      })),
    addWorkTask: (title, time, priority, date?: string) => {
      const tempId = `w-${Date.now()}`;
      const dotColor = PRIORITY_DOT_COLORS[priority];
      const todayKey = toGlowDateKey(GLOW_TODAY);
      const targetDate = date || todayKey;
      const bucket = targetDate === todayKey ? 'agenda' : 'next_7_days';
      
      const newTask = { 
        id: tempId, 
        title, 
        time: time || undefined, 
        done: false, 
        dotColor, 
        priority,
        dueDate: bucket === 'next_7_days' ? targetDate : undefined,
      };
      
      setState((prev) => ({
        ...prev,
        workTasks: bucket === 'agenda' 
          ? [...prev.workTasks, newTask]
          : [...prev.next7DaysTasks, newTask],
      }));
      
      void glowApi.work
        .createTask({ 
          bucket, 
          title, 
          time: time || undefined, 
          dot_color: dotColor, 
          priority,
          due_date: bucket === 'next_7_days' ? targetDate : undefined,
        })
        .then((created) => {
          if (!created?.id) return;
          setState((prev) => ({
            ...prev,
            workTasks: prev.workTasks.map((w) => (w.id === tempId ? { ...w, id: created.id } : w)),
            next7DaysTasks: prev.next7DaysTasks.map((w) => (w.id === tempId ? { ...w, id: created.id } : w)),
          }));
        });

      // Auto-create calendar event/reminder based on rules
      if (time && time.trim()) {
        // Has time -> create calendar event (reminder on that date & time)
        void glowApi.calendar.createEvent({ event_date: targetDate, title: `${title} (${time})` });
      } else if (targetDate !== todayKey) {
        // No time, but date != today -> create calendar event as all-day reminder
        void glowApi.calendar.createEvent({ event_date: targetDate, title });
      }
      // No time and date === today -> no calendar reminder needed
    },
    deleteWorkTask: (id) => {
      setState((prev) => ({
        ...prev,
        workTasks: prev.workTasks.filter((item) => item.id !== id),
        carriedOverTasks: prev.carriedOverTasks.filter((item) => item.id !== id),
        next7DaysTasks: prev.next7DaysTasks.filter((item) => item.id !== id),
      }));
      void glowApi.work.remove(id);
    },
    moveCarriedToToday: (id) =>
      setState((prev) => {
        const task = prev.carriedOverTasks.find((item) => item.id === id);
        if (!task) return prev;
        void glowApi.work.updateTask(id, { bucket: 'agenda', subtitle: 'Today' });
        return {
          ...prev,
          carriedOverTasks: prev.carriedOverTasks.filter((item) => item.id !== id),
          workTasks: [...prev.workTasks, { ...task, subtitle: 'Today' }],
        };
      }),
    moveAllCarriedToToday: () =>
      setState((prev) => {
        if (prev.carriedOverTasks.length === 0) return prev;
        void glowApi.work.moveAllCarriedToToday();
        return {
          ...prev,
          carriedOverTasks: [],
          workTasks: [
            ...prev.workTasks,
            ...prev.carriedOverTasks.map((task) => ({ ...task, subtitle: 'Today' })),
          ],
        };
      }),
    addCalendarEvent: (date, title) => {
      const tempId = `ce-${Date.now()}`;
      let pickedColor = '#c9dff2';
      setState((prev) => {
        pickedColor = ['#c9dff2', '#d9c8f0', '#f2d8c9', '#cde8d8'][
          prev.calendarEvents.length % 4
        ];
        return {
          ...prev,
          calendarEvents: [...prev.calendarEvents, { id: tempId, date, title, color: pickedColor }],
        };
      });
      void glowApi.calendar.createEvent({ event_date: date, title, color: pickedColor }).then((created) => {
        if (!created?.id) return;
        setState((prev) => ({
          ...prev,
          calendarEvents: prev.calendarEvents.map((e) => (e.id === tempId ? { ...e, id: created.id } : e)),
        }));
      });
    },
    addGroceryList: (title, subtitle) => {
      const tempId = `g-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        groceryLists: [
          ...prev.groceryLists,
          { id: tempId, title, subtitle: subtitle || undefined, items: [] },
        ],
      }));
      void glowApi.groceries.createList({ title, subtitle: subtitle || undefined }).then((created) => {
        if (!created?.id) return;
        setState((prev) => ({
          ...prev,
          groceryLists: prev.groceryLists.map((l) => (l.id === tempId ? { ...l, id: created.id } : l)),
        }));
      });
    },
    addGroceryItem: (listId, name, qty) => {
      const tempId = `gi-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        groceryLists: prev.groceryLists.map((list) =>
          list.id === listId
            ? {
                ...list,
                items: [...list.items, { id: tempId, name, qty: qty || undefined, done: false }],
              }
            : list,
        ),
      }));
      void glowApi.groceries.createItem({ list_id: listId, name, qty: qty || undefined }).then((created) => {
        if (!created?.id) return;
        setState((prev) => ({
          ...prev,
          groceryLists: prev.groceryLists.map((list) =>
            list.id !== listId
              ? list
              : {
                  ...list,
                  items: list.items.map((it) => (it.id === tempId ? { ...it, id: created.id } : it)),
                },
          ),
        }));
      });
    },
    toggleGroceryItem: (listId, itemId) =>
      setState((prev) => ({
        ...prev,
        groceryLists: prev.groceryLists.map((list) =>
          list.id === listId
            ? {
                ...list,
                items: list.items.map((item) => {
                  if (item.id !== itemId) return item;
                  const done = !item.done;
                  void glowApi.groceries.updateItem(itemId, { done });
                  return { ...item, done };
                }),
              }
            : list,
        ),
      })),
    setMeal: (dateKey, slot, value) => {
      setState((prev) => ({
        ...prev,
        mealPlan: {
          ...prev.mealPlan,
          [dateKey]: { ...prev.mealPlan[dateKey], [slot]: value },
        },
      }));
      const field = slot === 'firstMeal' ? 'first_meal' : slot;
      void glowApi.groceries.upsertMeal({ plan_date: dateKey, [field]: value });
    },
    addExtraMeal: (dateKey, value) =>
      setState((prev) => {
        const day = prev.mealPlan[dateKey] ?? {};
        const extras = [...(day.extras ?? []), value];
        void glowApi.groceries.upsertMeal({ plan_date: dateKey, extras });
        return {
          ...prev,
          mealPlan: {
            ...prev.mealPlan,
            [dateKey]: { ...day, extras },
          },
        };
      }),
    copyLastWeekMeals: (weekStartKey) =>
      setState((prev) => {
        const start = new Date(`${weekStartKey}T00:00:00`);
        const nextPlan = { ...prev.mealPlan };
        for (let i = 0; i < 7; i++) {
          const target = new Date(start);
          target.setDate(start.getDate() + i);
          const source = new Date(target);
          source.setDate(target.getDate() - 7);
          const sourcePlan = prev.mealPlan[toGlowDateKey(source)];
          if (!sourcePlan) continue;
          const targetKey = toGlowDateKey(target);
          const targetPlan = nextPlan[targetKey] ?? {};
          const merged = {
            ...targetPlan,
            firstMeal: targetPlan.firstMeal ?? sourcePlan.firstMeal,
            lunch: targetPlan.lunch ?? sourcePlan.lunch,
            dinner: targetPlan.dinner ?? sourcePlan.dinner,
            extras: targetPlan.extras ?? sourcePlan.extras,
          };
          nextPlan[targetKey] = merged;
          void glowApi.groceries.upsertMeal({
            plan_date: targetKey,
            first_meal: merged.firstMeal ?? null,
            lunch: merged.lunch ?? null,
            dinner: merged.dinner ?? null,
            extras: merged.extras ?? [],
          });
        }
        return { ...prev, mealPlan: nextPlan };
      }),
    toggleSelfCareStep: (routineId, stepId, dateKey) =>
      setState((prev) => ({
        ...prev,
        selfCareRoutines: prev.selfCareRoutines.map((routine) =>
          routine.id !== routineId
            ? routine
            : {
                ...routine,
                steps: routine.steps.map((step) => {
                  if (step.id !== stepId) return step;
                  const doneOn = step.doneOn.includes(dateKey)
                    ? step.doneOn.filter((d) => d !== dateKey)
                    : [...step.doneOn, dateKey];
                  void glowApi.selfCare.updateStep(stepId, { done_on: doneOn });
                  return { ...step, doneOn };
                }),
              },
        ),
      })),
    addSelfCareStep: (routineId, title, note) => {
      const tempId = `scs-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        selfCareRoutines: prev.selfCareRoutines.map((routine) =>
          routine.id !== routineId
            ? routine
            : {
                ...routine,
                steps: [
                  ...routine.steps,
                  { id: tempId, title, note: note || undefined, doneOn: [] },
                ],
              },
        ),
      }));
      void glowApi.selfCare.createStep({ routine_id: routineId, title, note: note || undefined }).then((created) => {
        if (!created?.id) return;
        setState((prev) => ({
          ...prev,
          selfCareRoutines: prev.selfCareRoutines.map((routine) =>
            routine.id !== routineId
              ? routine
              : {
                  ...routine,
                  steps: routine.steps.map((s) => (s.id === tempId ? { ...s, id: created.id } : s)),
                },
          ),
        }));
      });
    },
    setSelfCareDayTag: (dateKey, tag) => {
      const trimmed = tag.trim();
      setState((prev) => {
        const nextTags = { ...prev.selfCareDayTags };
        if (trimmed) nextTags[dateKey] = trimmed;
        else delete nextTags[dateKey];
        return { ...prev, selfCareDayTags: nextTags };
      });
      void glowApi.today.upsertDailyLog({ log_date: dateKey, self_care_day_tag: trimmed || null });
    },
    addWorkout: (dateKey, activity, time, lengthMin) => {
      const tempId = `fw-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        fitnessWorkouts: [
          ...prev.fitnessWorkouts,
          { id: tempId, date: dateKey, activity, time, lengthMin, done: false },
        ],
      }));
      void glowApi.fitness
        .createWorkout({ workout_date: dateKey, activity, time, length_min: lengthMin })
        .then((created) => {
          if (!created?.id) return;
          setState((prev) => ({
            ...prev,
            fitnessWorkouts: prev.fitnessWorkouts.map((w) => (w.id === tempId ? { ...w, id: created.id } : w)),
          }));
        });
    },
    toggleWorkout: (id) =>
      setState((prev) => ({
        ...prev,
        fitnessWorkouts: prev.fitnessWorkouts.map((w) => {
          if (w.id !== id) return w;
          const done = !w.done;
          void glowApi.fitness.updateWorkout(id, { done });
          return { ...w, done };
        }),
      })),
    setWorkoutNote: (id, note) => {
      setState((prev) => ({
        ...prev,
        fitnessWorkouts: prev.fitnessWorkouts.map((w) =>
          w.id === id ? { ...w, note: note || undefined } : w,
        ),
      }));
      void glowApi.fitness.updateWorkout(id, { note: note || null });
    },
    addNotebookPage: (category = 'General', groupId: string | null = null) => {
      const tempId = `np-${Date.now()}`;
      const normalized = category.trim() || 'General';
      setState((prev) => ({
        ...prev,
        notebookPages: [
          ...prev.notebookPages,
          {
            id: tempId,
            category: normalized,
            group_id: groupId,
            title: 'Untitled',
            content: '',
            updatedAt: GLOW_TODAY.toLocaleDateString(glowIntlLocale(state.locale), {
              month: 'short',
              day: 'numeric',
            }),
          },
        ],
      }));
      void glowApi.notebook
        .createPage({ category: normalized, group_id: groupId, title: 'Untitled', content: '' })
        .then((created) => {
          if (!created?.id) return;
          setState((prev) => ({
            ...prev,
            notebookPages: prev.notebookPages.map((p) =>
              p.id === tempId ? { ...p, id: created.id } : p,
            ),
          }));
        });
    },
    saveNotebookPage: (id, patch) => {
      setState((prev) => ({
        ...prev,
        notebookPages: prev.notebookPages.map((page) =>
          page.id === id ? { ...page, ...patch } : page,
        ),
      }));
      void glowApi.notebook.updatePage(id, patch);
    },
    deleteNotebookPage: (id) => {
      setState((prev) => ({
        ...prev,
        notebookPages: prev.notebookPages.filter((p) => p.id !== id),
      }));
      void glowApi.notebook.deletePage(id);
    },
    deleteNotebookSection: (sectionName) => {
      const lower = sectionName.trim().toLowerCase();
      setState((prev) => ({
        ...prev,
        notebookPages: prev.notebookPages.filter(
          (p) => (p.category?.trim() || 'General').toLowerCase() !== lower,
        ),
        notebookGroups: (prev.notebookGroups ?? []).filter(
          (g) => g.section.trim().toLowerCase() !== lower,
        ),
      }));
      void glowApi.notebook.deleteSection(sectionName);
    },
    addNotebookGroup: (section, name, parentId = null) => {
      const tempId = `ng-${Date.now()}`;
      const cleanSec = section.trim() || 'General';
      const cleanName = name.trim() || 'Grup Baru';
      setState((prev) => ({
        ...prev,
        notebookGroups: [
          ...(prev.notebookGroups ?? []),
          {
            id: tempId,
            section: cleanSec,
            parent_id: parentId,
            name: cleanName,
            sort_order: (prev.notebookGroups ?? []).length,
          },
        ],
      }));
      void glowApi.notebook
        .createGroup({ section: cleanSec, parent_id: parentId, name: cleanName })
        .then((created) => {
          if (!created?.id) return;
          setState((prev) => ({
            ...prev,
            notebookGroups: (prev.notebookGroups ?? []).map((g) =>
              g.id === tempId ? created : g,
            ),
            notebookPages: prev.notebookPages.map((p) =>
              p.group_id === tempId ? { ...p, group_id: created.id } : p,
            ),
          }));
        });
    },
    updateNotebookGroup: (id, patch) => {
      setState((prev) => {
        const groups = prev.notebookGroups ?? [];
        const current = groups.find((g) => g.id === id);
        if (!current) return prev;
        const resolvedSection =
          patch.parent_id !== undefined && patch.parent_id !== null
            ? (groups.find((g) => g.id === patch.parent_id)?.section ?? current.section)
            : (patch.section ?? current.section);
        return {
          ...prev,
          notebookGroups: groups.map((g) =>
            g.id === id
              ? { ...g, ...patch, section: resolvedSection }
              : g.parent_id === id && resolvedSection !== current.section
                ? { ...g, section: resolvedSection }
                : g,
          ),
          notebookPages:
            resolvedSection !== current.section
              ? prev.notebookPages.map((p) =>
                  p.group_id === id ? { ...p, category: resolvedSection } : p,
                )
              : prev.notebookPages,
        };
      });
      void glowApi.notebook.updateGroup(id, patch);
    },
    deleteNotebookGroup: (id, mode = 'promote') => {
      setState((prev) => {
        const groups = prev.notebookGroups ?? [];
        const target = groups.find((g) => g.id === id);
        if (!target) return prev;
        const childIds = new Set(groups.filter((g) => g.parent_id === id).map((g) => g.id));
        if (mode === 'cascade') {
          return {
            ...prev,
            notebookGroups: groups.filter((g) => g.id !== id && !childIds.has(g.id)),
            notebookPages: prev.notebookPages.filter(
              (p) => p.group_id !== id && (!p.group_id || !childIds.has(p.group_id)),
            ),
          };
        }
        return {
          ...prev,
          notebookGroups: groups
            .filter((g) => g.id !== id)
            .map((g) => (g.parent_id === id ? { ...g, parent_id: target.parent_id } : g)),
          notebookPages: prev.notebookPages.map((p) =>
            p.group_id === id ? { ...p, group_id: target.parent_id } : p,
          ),
        };
      });
      void glowApi.notebook.deleteGroup(id, mode);
    },
    reorderNotebookGroup: (groupId, direction) => {
      setState((prev) => {
        const groups = [...(prev.notebookGroups ?? [])];
        const target = groups.find((g) => g.id === groupId);
        if (!target) return prev;
        const siblings = groups.filter(
          (g) =>
            g.section.toLowerCase() === target.section.toLowerCase() &&
            g.parent_id === target.parent_id,
        );
        const pos = siblings.findIndex((g) => g.id === groupId);
        const swapPos = direction === 'up' ? pos - 1 : pos + 1;
        if (pos === -1 || swapPos < 0 || swapPos >= siblings.length) return prev;
        const idxA = groups.findIndex((g) => g.id === siblings[pos].id);
        const idxB = groups.findIndex((g) => g.id === siblings[swapPos].id);
        [groups[idxA], groups[idxB]] = [groups[idxB], groups[idxA]];
        const normalized = groups.map((g, idx) => ({ ...g, sort_order: idx }));
        void glowApi.notebook.reorderGroups(normalized.map((g) => g.id));
        return { ...prev, notebookGroups: normalized };
      });
    },
    reorderNotebookPage: (pageId, direction) => {
      setState((prev) => {
        const target = prev.notebookPages.find((p) => p.id === pageId);
        if (!target) return prev;
        const targetCat = (target.category?.trim() || 'General').toLowerCase();
        const catIndices = prev.notebookPages
          .map((p, idx) => ({ p, idx }))
          .filter(({ p }) => (p.category?.trim() || 'General').toLowerCase() === targetCat);
        const pos = catIndices.findIndex(({ p }) => p.id === pageId);
        if (pos === -1) return prev;
        const swapPos = direction === 'up' ? pos - 1 : pos + 1;
        if (swapPos < 0 || swapPos >= catIndices.length) return prev;

        const nextPages = [...prev.notebookPages];
        const idxA = catIndices[pos].idx;
        const idxB = catIndices[swapPos].idx;
        [nextPages[idxA], nextPages[idxB]] = [nextPages[idxB], nextPages[idxA]];

        try {
          localStorage.setItem(
            'glow-notebook-page-order',
            JSON.stringify(nextPages.map((p) => p.id)),
          );
        } catch {
          // ignore storage quota errors
        }
        void glowApi.notebook.reorderPages(nextPages.map((p) => p.id));

        return { ...prev, notebookPages: nextPages };
      });
    },
    addMoneyExpense: (amount, note, date, category) => {
      const tempId = `me-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        moneyExpenses: [
          ...prev.moneyExpenses,
          { id: tempId, amount, note: note || undefined, date, category },
        ],
      }));
      void glowApi.money
        .createExpense({ amount, note: note || undefined, expense_date: date, category })
        .then((created) => {
          if (!created?.id) return;
          setState((prev) => ({
            ...prev,
            moneyExpenses: prev.moneyExpenses.map((e) => (e.id === tempId ? { ...e, id: created.id } : e)),
          }));
        });
    },
    addMoneyBill: (title, amount, category, dueDate) => {
      const tempId = `mb-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        moneyBills: [...prev.moneyBills, { id: tempId, title, amount, category, dueDate }],
      }));
      void glowApi.money
        .createBill({ title, amount, category, due_date: dueDate })
        .then((created) => {
          if (!created?.id) return;
          setState((prev) => ({
            ...prev,
            moneyBills: prev.moneyBills.map((b) => (b.id === tempId ? { ...b, id: created.id } : b)),
          }));
        });
    },
    addMoneyIncome: (source, amount, date) => {
      const tempId = `mi-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        moneyIncomes: [...prev.moneyIncomes, { id: tempId, source, amount, date }],
      }));
      void glowApi.money.createIncome({ source, amount, income_date: date }).then((created) => {
        if (!created?.id) return;
        setState((prev) => ({
          ...prev,
          moneyIncomes: prev.moneyIncomes.map((i) => (i.id === tempId ? { ...i, id: created.id } : i)),
        }));
      });
    },
  };

  return <GlowContext.Provider value={value}>{children}</GlowContext.Provider>;
}

export function useGlowStore() {
  const ctx = useContext(GlowContext);
  if (!ctx) throw new Error('useGlowStore must be used inside GlowProvider');
  return ctx;
}
