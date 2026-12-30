export type GlowTabId =
  | 'today'
  | 'work'
  | 'calendar'
  | 'groceries'
  | 'self-care'
  | 'fitness'
  | 'notebook'
  | 'money'
  | 'user'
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

export interface NotebookGroup {
  id: string;
  section: string;
  parent_id: string | null;
  name: string;
  sort_order: number;
}

export interface NotebookPage {
  id: string;
  category: string;
  group_id?: string | null;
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

export type AccountType = 'ASSET' | 'LIABILITY' | 'INCOME' | 'EXPENSE';

export interface FamilyUserResponsibility {
  total_liquid_assets: number;
  total_expense_budget: number;
  total_savings_target: number;
  total_bills_and_installments: number;
  total_spending: number;
  internal_allowance_in: number;
  internal_allowance_out: number;
  safe_to_spend: number;
}

export interface FamilyUserItem {
  id: string;
  email: string;
  name: string;
  member_label: string;
  family_code: string;
  is_family_admin: boolean;
  tv_pin: string | null;
  responsibilities: FamilyUserResponsibility;
  assigned_coas: Array<{
    id: string;
    code: string;
    name: string;
    type: AccountType;
    monthly_budget: number;
    is_family_budget: boolean;
  }>;
}

export interface FamilyUsersResponse {
  family_code: string;
  period: { year: number; month: number };
  members: FamilyUserItem[];
  available_coas: Array<{
    id: string;
    code: string;
    name: string;
    type: AccountType;
    monthly_budget: number;
    fund_holder_user_id: string | null;
    is_family_budget: boolean;
  }>;
}

export interface FamilyMemberOption {
  id: string;
  name: string;
  member_label: string;
  is_family_admin: boolean;
}

export interface AuthSessionResponse {
  authenticated: boolean;
  user: {
    id: string;
    name: string;
    member_label: string;
    family_code: string;
    is_family_admin: boolean;
  } | null;
  family_members: FamilyMemberOption[];
}

export interface CoaOption {
  id: string;
  group_id: string;
  code: string;
  name: string;
  type: AccountType;
  color_hex?: string;
  parent_id?: string | null;
  parent_name?: string | null;
  is_parent?: boolean;
  monthly_budget?: number;
  effective_budget?: number;
  actual_spent?: number;
  fund_holder_user_id?: string | null;
  fund_holder_name?: string | null;
  fund_holder_label?: string | null;
  is_family_budget?: boolean;
  adjustment_amount?: number;
  adjustment_reasons?: string[];
  balance?: number;
}

export interface CategoryBudgetItem {
  id: string;
  group_id: string;
  code: string;
  name: string;
  type: AccountType;
  color_hex: string;
  sort_order: number;
  parent_id: string | null;
  parent_name: string | null;
  monthly_budget: number;
  effective_budget: number;
  actual_spent: number;
  remaining_budget: number;
  is_parent: boolean;
  fund_holder_user_id?: string | null;
  fund_holder_name?: string | null;
  fund_holder_label?: string | null;
  is_family_budget?: boolean;
  adjustment_amount?: number;
  adjustment_reasons?: string[];
  balance?: number;
}

export interface MoneySummary {
  safe_to_spend: number;
  actual_income?: number;
  projected_income?: number;
  total_income: number;
  total_spending: number;
  total_bills: number;
  total_installments: number;
  total_savings_transferred?: number;
  internal_allowance_in?: number;
  internal_allowance_out?: number;
  total_liquid_assets?: number;
  total_savings_balance: number;
  total_remaining_debt: number;
  total_external_debt?: number;
  total_all_debt?: number;
  total_expense_budget?: number;
  total_savings_target?: number;
  total_monthly_commitment?: number;
  remaining_after_commitment?: number;
  net_worth: number;
  savings_goal?: {
    target_monthly: number;
    transferred_this_month: number;
    remaining_target: number;
    progress_percent: number;
  };
}

export interface HotMoneySummary {
  total_limit: number;
  used_balance: number;
  available_limit: number;
  next_due_date: string;
  billing_date: number;
  due_date: number;
}

export interface ActiveBillOrInstallment {
  id: string;
  kind: 'BILL' | 'INSTALLMENT';
  bill_type?: 'REGULAR' | 'ARREARS';
  installment_kind?: 'INTERNAL_DEBT' | 'EXTERNAL_INSTALLMENT';
  payment_type?: 'BILL_PAYMENT' | 'DEBT_INSTALLMENT';
  title: string;
  amount: number;
  principal_per_month?: number | null;
  interest_per_month?: number | null;
  due_date: string;
  period_key: string;
  status: 'unpaid' | 'paid';
  loan_journal_id?: string;
  coa_id?: string | null;
  holder_user_id?: string | null;
  note?: string | null;
  tenor?: number;
  start_period?: string;
  end_period?: string;
  due_day?: number;
}

export interface OpeningBalanceAccountItem {
  id: string;
  code: string;
  name: string;
  type: 'ASSET' | 'LIABILITY';
  is_spendable_cash: boolean;
  balance: number;
}

export interface OpeningBalancePreview {
  cutoff_date: string;
  note: string;
  active_opening_journal_id: string | null;
  accounts: OpeningBalanceAccountItem[];
}

export interface OpeningBalancePostResponse {
  journal_id: string;
  cutoff_date: string;
  total_assets: number;
  total_liabilities: number;
  equity: number;
}

export interface MoneyFormulaMetrics {
  kas_dan_bank: number;
  tabungan: number;
  tabungan_non_belanja?: number;
  tagihan_belum_dibayar: number;
  sisa_anggaran: number;
  dana_kantong: number;
  utang_cc_belum_dilunasi: number;
  pemasukan_belum_diterima: number;
  dana_aman: number;
  proyeksi_sisa: number;
  total_aset: number;
  total_liabilitas: number;
  kekayaan_bersih: number;
  total_pos_bersama: number;
  dana_aman_sebelum_pos_bersama?: number;
}

export interface MoneyDashboardPayload {
  has_opening_balance?: boolean;
  period: {
    year: number;
    month: number;
    period_key: string;
    view: 'month' | 'week';
    start_date?: string;
    end_date?: string;
    cycle_label?: string;
  };
  formula?: MoneyFormulaMetrics | null;
  scope?: {
    mode: 'family' | 'person';
    user_id: string | null;
    family_code: string;
  };
  family_members?: FamilyMemberOption[];
  member_cards?: Array<{
    id: string;
    name: string;
    member_label: string;
    total_liquid_assets: number;
    total_expense_budget: number;
    safe_to_spend: number;
  }>;
  projection?: {
    period_key: string;
    projected_fixed_income: number;
    planned_expense_budget: number;
    planned_bills_and_installments: number;
    planned_savings_allocation: number;
    planned_transfer_net?: number;
    projected_net_surplus: number;
  } | null;
  salary: {
    period_key: string;
    status: 'PROJECTED' | 'POSTED' | 'PRE_RECORDING';
    amount: number;
    payday: number;
    delta_from_prev_year: number;
    journal_id: string | null;
    label?: string;
  };
  summary: MoneySummary;
  hot_money: HotMoneySummary;
  income_breakdown: Array<{ source: string; amount: number }>;
  active_bills_and_installments: ActiveBillOrInstallment[];
  category_allocations: Array<{ coa_id: string; name: string; amount: number }>;
  recent_transactions: Array<{
    id: string;
    date: string;
    reference_type: string;
    description: string;
    recorded_by: string | null;
    amount: number;
    category_name: string;
  }>;
  planned_transfers?: Array<{
    id: string;
    title: string;
    source_coa_id: string;
    target_coa_id: string;
    target_coa_name: string;
    amount: number;
    transferred_amount: number;
    status: 'sudah ditransfer' | 'belum ditransfer';
  }>;
  coas: CoaOption[];
}

export interface SalaryTimelineItem {
  period_key: string;
  label: string;
  amount: number;
  source: 'JOURNAL' | 'SCHEDULE';
  status_ui: 'POSTED' | 'PROJECTED';
  is_transition: boolean;
  delta_prev: number;
}

export interface SalaryTimelineResponse {
  payday: number;
  schedules: Array<{ effective_from: string; amount: number }>;
  timeline: SalaryTimelineItem[];
}

export interface GroupedBillsResponse {
  status: 'unpaid' | 'paid';
  grouped: Array<{
    year: string;
    total_amount: number;
    items: ActiveBillOrInstallment[];
  }>;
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
  notebookGroups?: NotebookGroup[];
  moneyExpenses: MoneyExpense[];
  moneyBills: MoneyBill[];
  moneyIncomes: MoneyIncome[];
  moneyDashboard?: MoneyDashboardPayload | null;
  fitnessItems: FitnessItem[];
  selfCareItems: SelfCareItem[];
}
