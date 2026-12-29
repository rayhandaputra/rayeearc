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

async function apiReq<T>(
  method: 'GET' | 'POST' | 'PATCH',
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
  createActorClaim: (body: {
    period_key?: string;
    debtor_user_id?: string | null;
    debtor_label: string;
    creditor_scope: string;
    creditor_label: string;
    target_budget_coa_id?: string | null;
    title: string;
    amount: number;
    status?: 'DRAFT' | 'NOTIFIED' | 'SETTLED';
    note?: string;
  }) => apiReq<{ id: string }>('POST', '/api/money/actor-claims', body),
  updateActorClaim: (id: string, body: { status: 'DRAFT' | 'NOTIFIED' | 'SETTLED'; note?: string }) =>
    apiReq<{ id: string; status: string }>('PATCH', `/api/money/actor-claims/${encodeURIComponent(id)}`, body),
  netOffClaims: (claimIds: string[], note?: string) =>
    apiReq<{ settled_count: number }>('POST', '/api/money/actor-claims/net-off', {
      claim_ids: claimIds,
      note,
    }),
};
