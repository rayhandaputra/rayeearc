export interface AllocationPlanItem {
  coa_id: string;
  name: string;
  amount: number;
  kind: 'EXPENSE' | 'BILL' | 'SAVINGS';
}

export interface ExecutedTransferBatch {
  id: string;
  period_key: string;
  from_coa_id: string;
  to_coa_id: string;
  total_amount: number;
  items: AllocationPlanItem[];
  note: string | null;
  created_on: string;
}

export interface AllocationPlanPayload {
  period_key: string;
  cycle_label: string;
  total_income: number;
  payroll_coa: { id: string; name: string; balance: number };
  wife_target_coa: { id: string; name: string };
  wife_user_id: string | null;
  husband_user_id: string | null;
  istri_items: AllocationPlanItem[];
  istri_total: number;
  suami_items: AllocationPlanItem[];
  suami_total: number;
  unallocated_amount: number;
  suami_needs_rescue: boolean;
  executed_batches: ExecutedTransferBatch[];
}

export interface ActorClaimItem {
  id: string;
  period_key: string;
  debtor_user_id: string | null;
  debtor_label: string;
  creditor_scope: string;
  creditor_label: string;
  source_journal_id: string | null;
  source_bill_id: string | null;
  target_budget_coa_id: string | null;
  title: string;
  amount: number;
  status: 'DRAFT' | 'NOTIFIED' | 'SETTLED';
  pic_user_id: string | null;
  note: string | null;
  settled_on: string | null;
  created_on: string;
}

export interface ActorClaimsPayload {
  period_key: string;
  claims: ActorClaimItem[];
  summary: {
    istri_owes_family: number;
    suami_owes_istri: number;
    net_istri_minus_suami: number;
    draft_count: number;
    active_count: number;
  };
}

export interface ChatHistoryItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  draft_id: string | null;
  journal_id: string | null;
  period_key: string;
  chat_date: string;
  created_on: string;
}

export interface ShoppingItemEntry {
  id: string;
  name: string;
  qty?: string;
  estimated_amount?: number;
  done: boolean;
}

export interface ShoppingBudgetMapping {
  coa_id: string;
  coa_name: string;
  custom_amount: number;
}

export interface WeeklyShoppingPlan {
  id: string;
  period_key: string;
  week_label: string;
  title: string;
  items: ShoppingItemEntry[];
  budget_mappings: ShoppingBudgetMapping[];
  total_mapped_budget: number;
  created_on: string;
}

export interface CustomReminderItem {
  id: string;
  title: string;
  remind_at: string;
  enable_alarm: boolean;
  enable_push: boolean;
  is_done: boolean;
  created_on: string;
}

async function apiReq<T>(
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  path: string,
  body?: Record<string, unknown>,
): Promise<{ data: T | null; error: string | null }> {
  try {
    const res = await fetch(path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = (await res.json().catch(() => null)) as {
      data?: T;
      error_message?: string | null;
    } | null;
    if (!res.ok) {
      return { data: null, error: json?.error_message || `HTTP ${res.status}` };
    }
    return { data: (json?.data ?? json ?? null) as T | null, error: null };
  } catch (err) {
    return { data: null, error: err instanceof Error ? err.message : 'Koneksi gagal' };
  }
}

export const catatuApi = {
  getScopedFamilyHealth: (params: {
    year?: number;
    month?: number;
    userId?: string | null;
    includeFamily: boolean;
  }) => {
    const qs = new URLSearchParams();
    if (params.year) qs.set('year', String(params.year));
    if (params.month) qs.set('month', String(params.month));
    qs.set('mode', 'person');
    if (params.userId) qs.set('user_id', params.userId);
    if (params.includeFamily) qs.set('include_family', 'true');
    return apiReq<unknown>('GET', `/api/tv/family-health?${qs.toString()}`);
  },
  getAllocationPlan: (year?: number, month?: number) => {
    const qs = new URLSearchParams();
    if (year) qs.set('year', String(year));
    if (month) qs.set('month', String(month));
    const q = qs.toString();
    return apiReq<AllocationPlanPayload>('GET', `/api/money/allocation-plan${q ? `?${q}` : ''}`);
  },
  executeBatchTransfer: (body: {
    period_key?: string;
    from_coa_id: string;
    to_coa_id: string;
    recipient_user_id?: string | null;
    items: AllocationPlanItem[];
    note?: string;
  }) => apiReq<{ batch_id: string; journal_id: string; total_amount: number }>('POST', '/api/money/batch-transfer', body),
  listActorClaims: (periodKey?: string) =>
    apiReq<ActorClaimsPayload>(
      'GET',
      `/api/money/actor-claims${periodKey ? `?period_key=${encodeURIComponent(periodKey)}` : ''}`,
    ),
  updateActorClaim: (id: string, body: { status: 'DRAFT' | 'NOTIFIED' | 'SETTLED'; note?: string }) =>
    apiReq<{ id: string; status: string }>('PATCH', `/api/money/actor-claims/${encodeURIComponent(id)}`, body),
  netOffClaims: (claimIds: string[], note?: string) =>
    apiReq<{ settled_count: number }>('POST', '/api/money/actor-claims/net-off', {
      claim_ids: claimIds,
      note,
    }),
  changePassword: (old_password: string, new_password: string) =>
    apiReq<{ changed: boolean }>('POST', '/api/auth/change-password', { old_password, new_password }),
  getChatHistory: () => apiReq<ChatHistoryItem[]>('GET', '/api/money/agent/history'),
  updateTransaction: (
    journalId: string,
    body: { target_coa_id?: string; amount?: number; description?: string; journal_date?: string },
  ) => apiReq<{ id: string; updated: boolean }>('PATCH', `/api/transactions/${encodeURIComponent(journalId)}`, body),
  createWallet: (body: {
    name: string;
    holder_user_id?: string | null;
    initial_deposit?: number;
    wallet_type?: 'CASH' | 'CREDIT';
    credit_limit?: number;
  }) => apiReq<{ id: string; name: string; is_credit?: boolean }>('POST', '/api/wallets', body),
  updatePreferences: (include_family: boolean) =>
    apiReq<{ include_family: boolean }>('PATCH', '/api/auth/preferences', { include_family }),
  updateWallet: (coaId: string, body: { name?: string; holder_user_id?: string | null }) =>
    apiReq<{ id: string; updated: boolean }>('PATCH', `/api/wallets/${encodeURIComponent(coaId)}`, body),
  deleteWallet: (coaId: string) =>
    apiReq<{ id: string; deleted: boolean }>('DELETE', `/api/wallets/${encodeURIComponent(coaId)}`),
  depositWallet: (coaId: string, body: { amount: number; note?: string }) =>
    apiReq<{ journal_id: string }>('POST', `/api/wallets/${encodeURIComponent(coaId)}/deposit`, body),
  transferWallets: (body: { from_coa_id: string; to_coa_id: string; amount: number; note?: string }) =>
    apiReq<{ journal_id: string }>('POST', '/api/wallets/transfer', body),
  listShoppingPlans: (periodKey?: string) =>
    apiReq<WeeklyShoppingPlan[]>(
      'GET',
      `/api/money/shopping-plans${periodKey ? `?period_key=${encodeURIComponent(periodKey)}` : ''}`,
    ),
  createShoppingPlan: (body: {
    period_key?: string;
    week_label: string;
    title: string;
    items?: ShoppingItemEntry[];
    budget_mappings?: ShoppingBudgetMapping[];
  }) => apiReq<{ id: string }>('POST', '/api/money/shopping-plans', body),
  updateShoppingPlan: (
    id: string,
    body: {
      title?: string;
      week_label?: string;
      items?: ShoppingItemEntry[];
      budget_mappings?: ShoppingBudgetMapping[];
    },
  ) => apiReq<{ id: string }>('PATCH', `/api/money/shopping-plans/${encodeURIComponent(id)}`, body),
  deleteShoppingPlan: (id: string) =>
    apiReq<{ id: string }>('DELETE', `/api/money/shopping-plans/${encodeURIComponent(id)}`),
  listReminders: () => apiReq<CustomReminderItem[]>('GET', '/api/money/reminders'),
  createReminder: (body: {
    title: string;
    remind_at: string;
    enable_alarm?: boolean;
    enable_push?: boolean;
  }) => apiReq<{ id: string }>('POST', '/api/money/reminders', body),
  updateReminder: (
    id: string,
    body: { is_done?: boolean; title?: string; remind_at?: string; enable_alarm?: boolean },
  ) => apiReq<{ id: string }>('PATCH', `/api/money/reminders/${encodeURIComponent(id)}`, body),
  deleteReminder: (id: string) =>
    apiReq<{ id: string }>('DELETE', `/api/money/reminders/${encodeURIComponent(id)}`),
};
