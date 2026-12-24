import type {
  GlowInitialPayload,
  GlowTabItem,
  MoodOption,
  WeekDayItem,
} from '~/components/features/glow/types';

export const GLOW_TABS: GlowTabItem[] = [
  { id: 'today', label: 'Today' },
  { id: 'work', label: 'Work' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'groceries', label: 'Groceries' },
  { id: 'self-care', label: 'Self-care' },
  { id: 'fitness', label: 'Fitness' },
  { id: 'notebook', label: 'Notebook' },
  { id: 'money', label: 'Money' },
  { id: 'user', label: 'Users' },
  { id: 'brain', label: 'Brain' },
];

export const WEEK_DAYS: WeekDayItem[] = [
  { id: 'mon', dayShort: 'Mon', dayNum: 30, progress: 0, dayName: 'Monday', subtitle: '' },
  { id: 'tue', dayShort: 'Tue', dayNum: 1, progress: 0, dayName: 'Tuesday', subtitle: '' },
  { id: 'wed', dayShort: 'Wed', dayNum: 2, progress: 0, dayName: 'Wednesday', subtitle: '' },
  { id: 'thu', dayShort: 'Thu', dayNum: 3, progress: 0, dayName: 'Thursday', subtitle: '' },
  { id: 'fri', dayShort: 'Fri', dayNum: 4, progress: 0, dayName: 'Friday', subtitle: '' },
  { id: 'sat', dayShort: 'Sat', dayNum: 5, progress: 0, dayName: 'Saturday', subtitle: '' },
  { id: 'sun', dayShort: 'Sun', dayNum: 6, progress: 0, dayName: 'Sunday', subtitle: '' },
];

export const MOOD_OPTIONS: MoodOption[] = ['Heavy', 'Low', 'Okay', 'Good', 'Bright'];

export const EMPTY_GLOW_PAYLOAD: GlowInitialPayload = {
  tabs: GLOW_TABS,
  weekDays: WEEK_DAYS,
  moodOptions: MOOD_OPTIONS,
  selectedDayId: 'sat',
  locale: 'EN',
  isDark: false,
  workTasks: [],
  carriedOverTasks: [],
  next7DaysTasks: [],
  calendarEvents: [],
  groceryLists: [],
  mealPlan: {},
  selfCareRoutines: [],
  selfCareDayTags: {},
  fitnessWorkouts: [],
  fitnessGoal: 4,
  notebookPages: [],
  moneyExpenses: [],
  moneyBills: [],
  moneyIncomes: [],
  moneyDashboard: null,
  fitnessItems: [],
  selfCareItems: [],
  schedule: [],
  trackers: [],
  waterGlasses: 0,
  waterGoal: 8,
  mood: 'Okay',
  energy: 3,
  habits: [],
  reminders: [],
};

export type GlowData = {
  initial: GlowInitialPayload;
  permissions: string[];
};
