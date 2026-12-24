import type {
  BrainItem,
  CreateBrainItemPayload,
  ItemStatus,
  ItemType,
} from './constant';

const BRAIN_PROXY_BASE = '/api/brain';

export const AGENT_CHAT_PROXY_URL = `${BRAIN_PROXY_BASE}/agent/chat`;

interface ApiEnvelope<T> {
  status?: 'success' | 'error';
  data?: T;
  error_message?: string | null;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  const json = (await res.json()) as ApiEnvelope<T> | T;

  if (!res.ok) {
    const errMsg =
      json && typeof json === 'object' && 'error_message' in json && json.error_message
        ? String(json.error_message)
        : `Request failed (${res.status})`;
    throw new Error(errMsg);
  }

  if (json && typeof json === 'object' && 'status' in json && 'data' in json) {
    const env = json as ApiEnvelope<T>;
    if (env.status === 'error') {
      throw new Error(env.error_message || 'API error');
    }
    return env.data as T;
  }

  return json as T;
}

export const brainApi = {
  fetchItems: (filters?: {
    status?: ItemStatus;
    type?: ItemType;
    domainId?: string;
  }): Promise<BrainItem[]> => {
    const params = new URLSearchParams();
    if (filters?.status) params.set('status', filters.status);
    if (filters?.type) params.set('type', filters.type);
    if (filters?.domainId) params.set('domainId', filters.domainId);
    const qs = params.toString();
    return requestJson<BrainItem[]>(
      `${BRAIN_PROXY_BASE}/items${qs ? `?${qs}` : ''}`,
    );
  },

  createItem: (payload: CreateBrainItemPayload): Promise<BrainItem> =>
    requestJson<BrainItem>(`${BRAIN_PROXY_BASE}/items`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateItem: (
    id: string,
    payload: Partial<
      Pick<
        BrainItem,
        | 'status'
        | 'nextMicroStep'
        | 'title'
        | 'content'
        | 'parentId'
        | 'tags'
        | 'metadata'
        | 'type'
      >
    >,
  ): Promise<BrainItem> =>
    requestJson<BrainItem>(`${BRAIN_PROXY_BASE}/items/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  updateItemStatus: (id: string, status: ItemStatus): Promise<BrainItem> =>
    brainApi.updateItem(id, { status }),

  updateNextMicroStep: (id: string, nextMicroStep: string | null): Promise<BrainItem> =>
    brainApi.updateItem(id, { nextMicroStep }),

  deleteItem: (id: string): Promise<{ id: string; deleted: boolean }> =>
    requestJson<{ id: string; deleted: boolean }>(`${BRAIN_PROXY_BASE}/items/${id}`, {
      method: 'DELETE',
    }),
};
