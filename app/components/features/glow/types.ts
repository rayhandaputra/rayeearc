export type GlowTabId =
  | 'today'
  | 'work'
  | 'calendar'
  | 'groceries'
  | 'self-care'
  | 'fitness'
  | 'notebook'
  | 'money'
  | 'brain';

export type MoodOption = 'Heavy' | 'Low' | 'Okay' | 'Good' | 'Bright';

export interface GlowTabItem {
  id: GlowTabId;
  label: string;
}

export interface WeekDayItem {
  id: string;
  dayShort: string;
  dayNum: number;
  progress: number;
  subtitle: string;
  dayName: string;
}

export interface ScheduleItem {
  id: string;
  time: string;
  title: string;
  subtitle?: string;
  done: boolean;
}

export interface TrackerItem {
  id: string;
  title: string;
  subtitle?: string;
  done: boolean;
}

export interface HabitItem {
  id: string;
  title: string;
  done: boolean;
  weekDots: boolean[];
}

export interface ReminderItem {
  id: string;
  title: string;
  done: boolean;
}

export type WorkPriority = 'high' | 'medium' | 'low' | 'none';

export interface CalendarEventItem {
  id: string;
  date: string;
  title: string;
  color?: string;
}

export interface GroceryListItem {
  id: string;
  name: string;
  qty?: string;
  done: boolean;
}

export interface GroceryList {
  id: string;
  title: string;
  subtitle?: string;
  items: GroceryListItem[];
}

export type MealSlotId = 'firstMeal' | 'lunch' | 'dinner';

export interface MealDayPlan {
  firstMeal?: string;
  lunch?: string;
  dinner?: string;
  extras?: string[];
}

export interface SelfCareStep {
  id: string;
  title: string;
  note?: string;
  toBuy?: boolean;
  doneOn: string[];
}

export interface SelfCareRoutine {
  id: string;
  title: string;
  steps: SelfCareStep[];
}

export interface WorkoutEntry {
  id: string;
  date: string;
  activity: string;
  time: string;
  lengthMin: number;
  note?: string;
  done: boolean;
}

export interface NotebookPage {
  id: string;
  category: string;
  title: string;
  content: string;
  updatedAt: string;
}

export type MoneyCategoryId =
  | 'groceries'
  | 'rent'
  | 'gas'
  | 'bills'
  | 'loans'
  | 'fun'
  | 'clothes'
  | 'other';

export interface MoneyExpense {
  id: string;
  amount: number;
  note?: string;
  date: string;
  category: MoneyCategoryId;
}

export interface MoneyBill {
  id: string;
  title: string;
  amount: number;
  category: MoneyCategoryId;
  dueDate: string;
}

export interface MoneyIncome {
  id: string;
  source: string;
  amount: number;
  date: string;
}

/** Presentasi kategori (label & warna) belongs to the feature layer,
 *  not the module (modules/glow/money). */
export interface MoneyCategoryMeta {
  id: MoneyCategoryId;
  label: string;
  color: string;
}

export interface WorkTaskItem {
  id: string;
  title: string;
  subtitle?: string;
  time?: string;
  done: boolean;
  dotColor: string;
  priority: WorkPriority;
  dueDate?: string;
}

export interface FitnessItem {
  id: string;
  title: string;
  meta: string;
  done: boolean;
}

export interface SelfCareItem {
  id: string;
  title: string;
  doneCount: number;
  totalCount: number;
}

export interface GlowInitialPayload {
  tabs: GlowTabItem[];
  weekDays: WeekDayItem[];
  moodOptions: MoodOption[];
  selectedDayId: string;
  locale: 'EN' | 'ID';
  isDark: boolean;
  schedule: ScheduleItem[];
  trackers: TrackerItem[];
  waterGlasses: number;
  waterGoal: number;
  mood: MoodOption;
  energy: number;
  habits: HabitItem[];
  reminders: ReminderItem[];
  workTasks: WorkTaskItem[];
  carriedOverTasks: WorkTaskItem[];
  next7DaysTasks: WorkTaskItem[];
  calendarEvents: CalendarEventItem[];
  groceryLists: GroceryList[];
  mealPlan: Record<string, MealDayPlan>;
  selfCareRoutines: SelfCareRoutine[];
  selfCareDayTags: Record<string, string>;
  fitnessWorkouts: WorkoutEntry[];
  fitnessGoal: number;
  notebookPages: NotebookPage[];
  moneyExpenses: MoneyExpense[];
  moneyBills: MoneyBill[];
  moneyIncomes: MoneyIncome[];
  fitnessItems: FitnessItem[];
  selfCareItems: SelfCareItem[];
}
