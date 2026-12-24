import { ErrorCatch } from './error-catch';

// Server-only API client. Do not export from builder/index.ts.

const mockOrders = [
  { name: 'Paket Setup Awal', qty: 2 },
  { name: 'Modul Builder TS', qty: 5 },
];

type ApiEnvelope<T> = {
  status?: 'success' | 'error';
  data?: T;
  error_message?: string | null;
};

export const getApiBaseUrl = () =>
  (process.env.API_URL || process.env.API_BASE_URL || '').replace(/\/+$/, '');

async function send<T>(
  request: Request,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  path: string,
  body?: Record<string, unknown>,
): Promise<T> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    if (method === 'GET' && path === '/order/list') return [...mockOrders] as T;
    if (method === 'POST' && path === '/order/create') {
      const item = { name: String(body?.name ?? ''), qty: Number(body?.qty ?? 1) };
      mockOrders.push(item);
      return { ok: true, item } as T;
    }
    return (method === 'GET' ? [] : { ok: true }) as T;
  }

  const headers: Record<string, string> = {
    cookie: request.headers.get('cookie') ?? '',
  };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    if (res.status >= 500) {
      void ErrorCatch({
        error: new Error(`API ${method} ${path} failed with ${res.status} ${res.statusText}`),
        code: res.status,
        context: 'builder/api',
        request,
      });
    }
    throw new Response(res.statusText, { status: res.status });
  }

  const json = (await res.json()) as ApiEnvelope<T> | T;
  if (
    json &&
    typeof json === 'object' &&
    'status' in json &&
    'data' in json
  ) {
    const env = json as ApiEnvelope<T>;
    if (env.status === 'error') {
      throw new Response(env.error_message || 'API error', { status: 400 });
    }
    return env.data as T;
  }
  return json as T;
}

export const api = {
  get: <T>(request: Request, path: string) => send<T>(request, 'GET', path),
  post: <T>(request: Request, path: string, body: Record<string, unknown>) =>
    send<T>(request, 'POST', path, body),
  patch: <T>(request: Request, path: string, body: Record<string, unknown>) =>
    send<T>(request, 'PATCH', path, body),
  del: <T>(request: Request, path: string) => send<T>(request, 'DELETE', path),
};
