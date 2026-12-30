type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

type ApiEnvelope<T> = {
  status?: 'success' | 'error';
  data?: T;
  error_message?: string | null;
};

async function request<T>(method: Method, path: string, body?: Record<string, unknown>): Promise<T | null> {
  try {
    const res = await fetch(`/api/glow${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiEnvelope<T>;
    return (json?.data ?? null) as T | null;
  } catch {
    return null;
  }
}

export const glowApi = {
  today: {
    updatePreferences: (patch: {
      locale?: 'EN' | 'ID';
      is_dark?: boolean;
      selected_day_id?: string;
      water_goal?: number;
      fitness_goal?: number;
    }) => request('PATCH', '/today/preferences', patch),

    upsertDailyLog: (patch: {
      log_date?: string;
      water_glasses?: number;
      mood?: string;
      energy?: number;
      self_care_day_tag?: string | null;
    }) => request('PATCH', '/today/daily-log', patch),

    createSchedule: (body: { time: string; title: string; subtitle?: string }) =>
      request<{ id: string }>('POST', '/today/schedules', body),
    updateSchedule: (id: string, patch: { done?: boolean; title?: string; time?: string }) =>
      request('PATCH', `/today/schedules/${id}`, patch),

    createTracker: (body: { title: string; subtitle?: string }) =>
      request<{ id: string }>('POST', '/today/trackers', body),
    updateTracker: (id: string, patch: { done?: boolean; title?: string }) =>
      request('PATCH', `/today/trackers/${id}`, patch),

    createHabit: (body: { title: string }) =>
      request<{ id: string }>('POST', '/today/habits', body),
    updateHabit: (id: string, patch: { done?: boolean; week_dots?: boolean[]; title?: string }) =>
      request('PATCH', `/today/habits/${id}`, patch),

    createReminder: (body: { title: string }) =>
      request<{ id: string }>('POST', '/today/reminders', body),
    updateReminder: (id: string, patch: { done?: boolean; title?: string }) =>
      request('PATCH', `/today/reminders/${id}`, patch),
  },

  work: {
    createTask: (body: {
      bucket?: 'agenda' | 'carried_over' | 'next_7_days';
      title: string;
      time?: string;
      dot_color?: string;
      priority?: 'high' | 'medium' | 'low' | 'none';
      due_date?: string;
    }) => request<{ id: string }>('POST', '/work/tasks', body),
    updateTask: (id: string, patch: { done?: boolean; bucket?: string; subtitle?: string | null }) =>
      request('PATCH', `/work/tasks/${id}`, patch),
    moveAllCarriedToToday: () => request('POST', '/work/tasks/move-carried'),
    remove: (id: string) => request('DELETE', `/work/tasks/${id}`),
  },

  calendar: {
    createEvent: (body: { event_date: string; title: string; color?: string }) =>
      request<{ id: string }>('POST', '/calendar/events', body),
    remove: (id: string) => request('DELETE', `/calendar/events/${id}`),
  },

  groceries: {
    createList: (body: { title: string; subtitle?: string }) =>
      request<{ id: string }>('POST', '/groceries/lists', body),
    createItem: (body: { list_id: string; name: string; qty?: string }) =>
      request<{ id: string }>('POST', '/groceries/items', body),
    updateItem: (id: string, patch: { done?: boolean }) =>
      request('PATCH', `/groceries/items/${id}`, patch),
    upsertMeal: (body: {
      plan_date: string;
      first_meal?: string | null;
      lunch?: string | null;
      dinner?: string | null;
      extras?: string[];
    }) => request('PUT', '/groceries/meals', body),
  },

  selfCare: {
    createStep: (body: { routine_id: string; title: string; note?: string }) =>
      request<{ id: string }>('POST', '/self-care/steps', body),
    updateStep: (id: string, patch: { done_on?: string[] }) =>
      request('PATCH', `/self-care/steps/${id}`, patch),
  },

  fitness: {
    createWorkout: (body: {
      workout_date: string;
      activity: string;
      time: string;
      length_min: number;
    }) => request<{ id: string }>('POST', '/fitness/workouts', body),
    updateWorkout: (id: string, patch: { done?: boolean; note?: string | null }) =>
      request('PATCH', `/fitness/workouts/${id}`, patch),
  },

  notebook: {
    createPage: (body: {
      category?: string;
      group_id?: string | null;
      title: string;
      content: string;
    }) => request<{ id: string }>('POST', '/notebook/pages', body),
    updatePage: (
      id: string,
      patch: { category?: string; group_id?: string | null; title?: string; content?: string },
    ) => request('PATCH', `/notebook/pages/${id}`, patch),
    reorderPages: (orderedIds: string[]) =>
      request('PATCH', '/notebook/pages/reorder', { orderedIds }),
    deletePage: (id: string) => request('DELETE', `/notebook/pages/${id}`),
    listGroups: () =>
      request<
        Array<{
          id: string;
          section: string;
          parent_id: string | null;
          name: string;
          sort_order: number;
        }>
      >('GET', '/notebook/groups'),
    createGroup: (body: {
      section: string;
      parent_id?: string | null;
      name: string;
      sort_order?: number;
    }) =>
      request<{
        id: string;
        section: string;
        parent_id: string | null;
        name: string;
        sort_order: number;
      }>('POST', '/notebook/groups', body),
    updateGroup: (
      id: string,
      patch: { section?: string; parent_id?: string | null; name?: string; sort_order?: number },
    ) => request('PATCH', `/notebook/groups/${id}`, patch),
    reorderGroups: (orderedIds: string[]) =>
      request('PATCH', '/notebook/groups/reorder', { orderedIds }),
    deleteGroup: (id: string, mode: 'promote' | 'cascade' = 'promote') =>
      request('DELETE', `/notebook/groups/${id}?mode=${mode}`),
    deleteSection: (name: string) =>
      request('DELETE', `/notebook/sections/${encodeURIComponent(name)}`),
  },

  money: {
    createExpense: (body: {
      amount: number;
      note?: string;
      expense_date: string;
      category: string;
    }) => request<{ id: string }>('POST', '/money/expenses', body),
    createBill: (body: {
      title: string;
      amount: number;
      category: string;
      due_date: string;
    }) => request<{ id: string }>('POST', '/money/bills', body),
    createIncome: (body: { source: string; amount: number; income_date: string }) =>
      request<{ id: string }>('POST', '/money/incomes', body),
  },
};

async function rootApiRequest<T>(
  method: Method,
  path: string,
  body?: Record<string, unknown>,
): Promise<{ data: T | null; error: string | null }> {
  try {
    const res = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = (await res.json()) as ApiEnvelope<T>;
    if (
      res.status === 401 &&
      path !== '/auth/login' &&
      path !== '/auth/me' &&
      typeof window !== 'undefined'
    ) {
      window.location.assign('/glow/login');
      return { data: null, error: 'Sesi berakhir, mengalihkan ke halaman login...' };
    }
    if (!res.ok) {
      return { data: null, error: json?.error_message || `Request failed (${res.status})` };
    }
    return { data: (json?.data ?? null) as T | null, error: null };
  } catch {
    return { data: null, error: 'Network error' };
  }
}

export const moneyApi = {
  login: (body: { email: string; password: string }) =>
    rootApiRequest<import('~/components/features/glow/types').AuthSessionResponse>(
      'POST',
      '/auth/login',
      body,
    ),
  logout: () => rootApiRequest('POST', '/auth/logout', {}),
  getMe: () =>
    rootApiRequest<import('~/components/features/glow/types').AuthSessionResponse>(
      'GET',
      '/auth/me',
    ),
  getDashboard: (
    year: number,
    month: number,
    view: 'month' | 'week' = 'month',
    scope: 'family' | 'person' = 'family',
    userId?: string | null,
  ) =>
    rootApiRequest<import('~/components/features/glow/types').MoneyDashboardPayload>(
      'GET',
      `/dashboard?year=${year}&month=${month}&view=${view}&scope=${scope}${userId ? `&user_id=${userId}` : ''}`,
    ),
  transferInternalAllowance: (body: {
    from_coa_id: string;
    to_coa_id: string;
    amount: number;
    journal_date: string;
    description?: string;
    recorded_by_user_id?: string;
  }) => rootApiRequest('POST', '/allowances/nafkah', body),
  getSalaryTimeline: (from: string, to: string) =>
    rootApiRequest<import('~/components/features/glow/types').SalaryTimelineResponse>(
      'GET',
      `/salary/timeline?from=${from}&to=${to}`,
    ),
  upsertSalarySchedule: (body: { effective_from: string; amount: number }) =>
    rootApiRequest<{ schedules: Array<{ effective_from: string; amount: number }> }>(
      'POST',
      '/salary/schedules',
      body,
    ),
  confirmSalary: (body: {
    year: number;
    month: number;
    amount?: number;
    received_date?: string;
    wallet_coa_id?: string;
  }) => rootApiRequest('POST', '/salary/confirm', body),
  createExpense: (body: {
    coa_id: string;
    wallet_coa_id: string;
    gross_amount: number;
    discount_amount: number;
    expense_date: string;
    note?: string;
    recorded_by?: 'Suami' | 'Istri';
  }) => rootApiRequest<{ journal_id: string }>('POST', '/transactions/expense', body),
  createIncome: (body: {
    coa_id: string;
    wallet_coa_id: string;
    amount: number;
    income_date: string;
    note?: string;
    recorded_by?: 'Suami' | 'Istri';
  }) => rootApiRequest<{ journal_id: string }>('POST', '/transactions/income', body),
  getBills: (status: 'unpaid' | 'paid') =>
    rootApiRequest<import('~/components/features/glow/types').GroupedBillsResponse>(
      'GET',
      `/bills?status=${status}`,
    ),
  createBill: (body: {
    kind?: 'RECURRING_BILL' | 'INSTALLMENT' | 'ARREARS';
    title: string;
    amount?: number;
    due_date?: string;
    holder_user_id?: string | null;
    note?: string | null;
    input_mode?: 'PER_MONTH' | 'TOTAL';
    monthly_amount?: number;
    principal_per_month?: number;
    interest_per_month?: number;
    total_amount?: number;
    remaining_months?: number;
    start_period?: string;
    end_period?: string;
    due_day?: number;
    coa_id?: string | null;
    is_recurring?: boolean;
  }) => rootApiRequest('POST', '/bills', body),
  updateBill: (
    id: string,
    patch: {
      title?: string;
      amount?: number;
      due_date?: string;
      monthly_amount?: number;
      principal_per_month?: number;
      interest_per_month?: number;
      remaining_months?: number;
      start_period?: string;
      end_period?: string;
      due_day?: number;
      coa_id?: string | null;
      is_recurring?: boolean;
    },
  ) => rootApiRequest('PATCH', `/bills/${encodeURIComponent(id)}`, patch),
  deleteBill: (id: string) => rootApiRequest('DELETE', `/bills/${encodeURIComponent(id)}`),
  payBill: (body: {
    bill_or_installment_id?: string;
    bill_id?: string;
    type?: 'DEBT_INSTALLMENT' | 'BILL_PAYMENT' | 'CC_ROLLOVER';
    period_key?: string;
    amount?: number;
    principal_amount?: number;
    interest_amount?: number;
    source_coa_id?: string;
    wallet_coa_id?: string;
    fee_amount?: number;
    fee_paid_from?: 'LIMIT' | 'BANK';
    paid_date: string;
    description?: string;
    recorded_by?: 'Suami' | 'Istri';
    gali_lobang?: {
      source_coa_id: string;
      target_period_key: string;
    };
  }) => rootApiRequest('POST', '/bills/pay', body),
  transferSavings: (body: {
    from_coa_id: string;
    to_coa_id: string;
    amount: number;
    journal_date: string;
    description?: string;
    recorded_by?: 'Suami' | 'Istri';
  }) => rootApiRequest('POST', '/savings/transfer', body),
  borrowFromSavings: (body: {
    title: string;
    amount: number;
    tenor: number;
    loan_date: string;
    target_coa_id: string;
    recorded_by?: 'Suami' | 'Istri';
  }) => rootApiRequest('POST', '/debts/borrow-savings', body),
  payInstallment: (body: {
    loan_journal_id: string;
    period_key: string;
    wallet_coa_id: string;
    paid_date: string;
    recorded_by?: 'Suami' | 'Istri';
  }) => rootApiRequest('POST', '/debts/pay-installment', body),
  executeCcRollover: (body: {
    principal_amount: number;
    fee_amount: number;
    fee_paid_from: 'LIMIT' | 'BANK';
    wallet_coa_id: string;
    rollover_date: string;
    note?: string;
    recorded_by?: 'Suami' | 'Istri';
  }) => rootApiRequest('POST', '/credit-cards/rollover', body),
  getCategories: (params: { type?: 'EXPENSE' | 'INCOME' | 'ASSET'; year: number; month: number }) =>
    rootApiRequest<import('~/components/features/glow/types').CategoryBudgetItem[]>(
      'GET',
      `/categories?${params.type ? `type=${params.type}&` : ''}year=${params.year}&month=${params.month}&flat=true`,
    ),
  createCategory: (body: {
    name: string;
    type: 'EXPENSE' | 'INCOME' | 'ASSET';
    parent_id?: string | null;
    monthly_budget?: number;
    color_hex?: string;
    fund_holder_user_id?: string | null;
    is_family_budget?: boolean;
  }) => rootApiRequest('POST', '/categories', body),
  updateCategory: (
    id: string,
    patch: {
      name?: string;
      parent_id?: string | null;
      monthly_budget?: number;
      color_hex?: string;
      sort_order?: number;
      is_active?: boolean;
      fund_holder_user_id?: string | null;
      is_family_budget?: boolean;
      clear_period_key?: string;
    },
  ) => rootApiRequest('PATCH', `/categories/${id}`, patch),
  deleteCategory: (id: string) => rootApiRequest('DELETE', `/categories/${id}`),
  getUsers: (familyCode = 'FAM_RAYHAN') =>
    rootApiRequest<import('~/components/features/glow/types').FamilyUsersResponse>(
      'GET',
      `/users?family_code=${encodeURIComponent(familyCode)}`,
    ),
  createUser: (body: {
    email: string;
    password: string;
    name: string;
    member_label: string;
    family_code: string;
    is_family_admin: boolean;
    tv_pin?: string | null;
  }) => rootApiRequest('POST', '/users', body),
  updateUser: (
    id: string,
    patch: {
      name?: string;
      member_label?: string;
      email?: string;
      password?: string;
      is_family_admin?: boolean;
      tv_pin?: string | null;
    },
  ) => rootApiRequest('PATCH', `/users/${id}`, patch),
  deleteUser: (id: string) => rootApiRequest('DELETE', `/users/${id}`),
  assignUserCoas: (userId: string, coaIds: string[]) =>
    rootApiRequest('PUT', `/users/${userId}/coas`, { coa_ids: coaIds }),
  getOpeningBalancePreview: (cutoffDate = '2026-12-28') =>
    rootApiRequest<import('~/components/features/glow/types').OpeningBalancePreview>(
      'GET',
      `/opening-balance/preview?cutoff_date=${encodeURIComponent(cutoffDate)}`,
    ),
  postOpeningBalance: (body: {
    cutoff_date: string;
    repost?: boolean;
    items: Array<{ coa_id: string; balance: number }>;
  }) =>
    rootApiRequest<import('~/components/features/glow/types').OpeningBalancePostResponse>(
      'POST',
      '/opening-balance/post',
      body,
    ),
  executePlannedTransfer: (body: {
    plan_id: string;
    period_key: string;
    transfer_date: string;
    recorded_by?: 'Suami' | 'Istri';
  }) => rootApiRequest('POST', '/transfers/execute', body),
  reverseTransaction: (id: string, reversalDate?: string) =>
    rootApiRequest(
      'POST',
      `/journals/${encodeURIComponent(id)}/reverse`,
      reversalDate ? { reversal_date: reversalDate } : {},
    ),
  listFeatureNotes: () =>
    rootApiRequest<
      Array<{
        id: string;
        title: string;
        detail: string | null;
        category: string;
        is_done: boolean;
        created_on: string;
        modified_on: string;
      }>
    >('GET', '/money/feature-notes'),
  createFeatureNote: (body: { title: string; detail?: string | null; category?: string }) =>
    rootApiRequest('POST', '/money/feature-notes', body),
  updateFeatureNote: (
    id: string,
    patch: { title?: string; detail?: string | null; category?: string; is_done?: boolean },
  ) => rootApiRequest('PATCH', `/money/feature-notes/${encodeURIComponent(id)}`, patch),
  deleteFeatureNote: (id: string) =>
    rootApiRequest('DELETE', `/money/feature-notes/${encodeURIComponent(id)}`),
  setBillVisibility: (id: string, is_hidden: boolean) =>
    rootApiRequest('PATCH', `/bills/${encodeURIComponent(id)}/visibility`, { is_hidden }),
  setHiddenBillMembers: (hidden_member_ids: string[]) =>
    rootApiRequest('PUT', '/bills/hidden-members', { hidden_member_ids }),
  getFamilyHealth: (
    year?: number,
    month?: number,
    mode: 'family' | 'person' = 'family',
  ) => {
    const q = new URLSearchParams({ mode });
    if (year) q.set('year', String(year));
    if (month) q.set('month', String(month));
    return rootApiRequest<import('~/components/features/mobile-pwa/money/tv-health-types').TvFamilyHealthPayload>(
      'GET',
      `/tv/family-health?${q.toString()}`,
    );
  },
  getIncomeControl: (params: { year?: number; month?: number; scope?: 'family' | 'person' }) => {
    const q = new URLSearchParams();
    if (params.year) q.set('year', String(params.year));
    if (params.month) q.set('month', String(params.month));
    if (params.scope) q.set('scope', params.scope);
    return rootApiRequest<import('~/components/features/glow/ui/money/IncomeControlDrawer').IncomeControlResponse>(
      'GET',
      `/income/control?${q.toString()}`,
    );
  },
  createIncomeSource: (body: {
    name: string;
    monthly_budget?: number;
    fund_holder_user_id?: string | null;
    default_wallet_coa_id?: string | null;
  }) => rootApiRequest('POST', '/income/sources', body),
  updateIncomeSource: (
    id: string,
    patch: {
      name?: string;
      monthly_budget?: number;
      fund_holder_user_id?: string | null;
      default_wallet_coa_id?: string | null;
    },
  ) => rootApiRequest('PATCH', `/income/sources/${encodeURIComponent(id)}`, patch),
  upsertIncomePlan: (body: {
    id?: string;
    period_key: string;
    coa_id: string;
    title: string;
    planned_amount: number;
    expected_date?: string | null;
    holder_user_id?: string | null;
    target_wallet_coa_id?: string | null;
    is_recurring?: boolean;
    recurring_day?: number;
  }) =>
    rootApiRequest(
      body.id ? 'PATCH' : 'POST',
      body.id ? `/income/plans/${encodeURIComponent(body.id)}` : '/income/plans',
      body,
    ),
  deleteIncomePlan: (id: string) =>
    rootApiRequest('DELETE', `/income/plans/${encodeURIComponent(id)}`),
  confirmIncomePlan: (
    id: string,
    body: { amount?: number; received_date?: string; wallet_coa_id?: string },
  ) => rootApiRequest('POST', `/income/plans/${encodeURIComponent(id)}/confirm`, body),
  addIncomeIntervention: (
    id: string,
    body: { effective_from: string; amount: number; note?: string | null },
  ) => rootApiRequest('POST', `/income/plans/${encodeURIComponent(id)}/interventions`, body),
  updateIncomeJournal: (
    id: string,
    body: { coa_id: string; wallet_coa_id: string; amount: number; income_date: string; note?: string },
  ) => rootApiRequest('PATCH', `/income/journals/${encodeURIComponent(id)}`, body),
  reverseIncomeJournal: (id: string) =>
    rootApiRequest('DELETE', `/income/journals/${encodeURIComponent(id)}`),
};
