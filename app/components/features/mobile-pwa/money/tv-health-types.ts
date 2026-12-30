export interface TvManagedCategory {
  id: string;
  name: string;
  spent: number;
  budget: number;
  is_family_budget?: boolean;
  scope_label?: string;
}

export interface TvActorSummary {
  id: string;
  name: string;
  member_label: string;
  wallet_balance: number;
  safe_to_spend: number;
  total_income?: number;
  unallocated_balance?: number;
  total_budget: number;
  personal_budget?: number;
  managed_bills_total?: number;
  managed_total_responsibility?: number;
  managed_total_realized?: number;
  hidden_bills_total?: number;
  hidden_bills_count?: number;
  total_spending: number;
  internal_allowance_in: number;
  internal_allowance_out: number;
  managed_categories: TvManagedCategory[];
}

export interface TvSubBudgetItem {
  id: string;
  name: string;
  color_hex?: string | null;
  spent: number;
  base_budget?: number;
  budget: number;
  holder_label: string;
}

export interface TvBudgetAllocation {
  id: string;
  name: string;
  color_hex?: string | null;
  spent: number;
  base_budget?: number;
  budget: number;
  holder_label: string;
  is_family_budget?: boolean;
  adjustment_amount?: number;
  adjustment_note?: string;
  sub_categories: TvSubBudgetItem[];
}

export interface TvBillScheduleRow {
  index: number;
  tenor: number;
  period_key: string;
  due_date: string;
  amount: number;
  is_paid: boolean;
}

export interface TvBillItem {
  id: string;
  kind?: 'BILL' | 'INSTALLMENT';
  installment_kind?: string;
  payment_type?: 'BILL_PAYMENT' | 'DEBT_INSTALLMENT';
  bill_type?: 'REGULAR' | 'ARREARS' | 'INSTALLMENT';
  title: string;
  amount: number;
  original_amount?: number;
  paid_amount?: number;
  overpaid_amount?: number;
  principal_per_month?: number | null;
  interest_per_month?: number | null;
  due_date: string;
  period_key: string;
  status?: 'unpaid' | 'paid';
  is_paid?: boolean;
  loan_journal_id?: string;
  coa_id?: string | null;
  coa_name?: string | null;
  is_recurring?: boolean;
  holder_user_id?: string | null;
  holder_label: string;
  executor_user_id?: string | null;
  executor_label?: string;
  tenor?: number;
  note?: string | null;
  schedule_rows: TvBillScheduleRow[];
}

export interface TvWalletItem {
  id: string;
  name: string;
  balance: number;
  is_spendable_cash: boolean;
  is_credit?: boolean;
  credit_limit?: number;
  used_amount?: number;
}

export interface TvActivityItem {
  id: string;
  date: string;
  category_name: string;
  description: string;
  amount: number;
  recorded_by: string;
}

export interface TvProjectionInstallment {
  title: string;
  amount: number;
}

export interface TvProjectionBudget {
  id: string;
  name: string;
  holder_label: string;
  base_budget: number;
  adjustment_amount: number;
  effective_budget: number;
  spent: number;
  remaining: number;
  has_activity: boolean;
}

export interface TvMonthlyProjectionItem {
  period_key: string;
  label: string;
  cycle_label: string;
  relation: 'PAST' | 'CURRENT' | 'FUTURE';
  status: 'PRE_RECORDING' | 'SURPLUS' | 'TIGHT' | 'DEFICIT';
  salary_amount: number;
  extra_income: number;
  total_income: number;
  expense_budget: number;
  savings_target: number;
  routine_bills: number;
  installments_amount: number;
  adjustments_amount: number;
  total_commitment: number;
  net_surplus: number;
  installments_detail: TvProjectionInstallment[];
  budgets_detail?: TvProjectionBudget[];
  notes: string[];
}

export interface TvHiddenBillItem {
  id: string;
  title: string;
  amount: number;
  bill_type: 'REGULAR' | 'ARREARS' | 'INSTALLMENT';
  due_date: string;
  holder_user_id: string | null;
  holder_label: string;
  executor_user_id: string | null;
  executor_label: string;
  is_hidden: boolean;
  hidden_by_member: boolean;
}

export interface TvHiddenSummary {
  hidden_count: number;
  hidden_total: number;
  hidden_member_ids: string[];
  items: TvHiddenBillItem[];
}

export interface TvSalaryMetrics {
  salary_amount: number;
  extra_income: number;
  total_savings_target: number;
  remaining_from_salary_only: number;
  income_breakdown?: Array<{ source: string; amount: number }>;
}

export interface TvFamilyHealthPayload {
  family_code: string;
  mode: 'family' | 'person';
  active_user_id: string | null;
  period: {
    year: number;
    month: number;
    period_key: string;
    cycle_label?: string;
    start_date: string;
    end_date: string;
    view?: string;
  };
  salary: {
    period_key: string;
    status: string;
    amount: number;
    payday?: number;
    label?: string;
  };
  salary_metrics?: TvSalaryMetrics;
  projection?: {
    projected_net_surplus: number;
    [key: string]: unknown;
  };
  summary: {
    safe_to_spend: number;
    total_liquid_assets: number;
    total_income: number;
    total_spending: number;
    total_expense_budget: number;
    total_bills: number;
    total_installments: number;
    total_savings_target?: number;
    net_worth: number;
    remaining_after_commitment?: number;
  };
  hot_money: {
    total_limit: number;
    used_balance: number;
    available_limit: number;
    next_due_date?: string;
    billing_date?: number;
    due_date?: number;
  };
  actors: TvActorSummary[];
  budget_allocations: TvBudgetAllocation[];
  active_bills: TvBillItem[];
  hidden_summary?: TvHiddenSummary;
  wallets: TvWalletItem[];
  recent_activities: TvActivityItem[];
  monthly_projection?: TvMonthlyProjectionItem[];
}
