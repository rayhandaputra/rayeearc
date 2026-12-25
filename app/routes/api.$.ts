import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';
import { getApiBaseUrl } from '~/builder/api';
import { ErrorCatch } from '~/builder/error-catch';

async function forward(request: Request, splat: string) {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    return Response.json(
      { status: 'error', error_message: 'Backend API_URL is not configured', data: null },
      { status: 503 },
    );
  }

  const url = new URL(request.url);
  const cleanSplat = splat.replace(/^\/+/, '');
  const target = `${baseUrl}/api/${cleanSplat}${url.search}`;
  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';

  try {
    const res = await fetch(target, {
      method: request.method,
      headers: {
        'Content-Type': request.headers.get('content-type') || 'application/json',
        cookie: request.headers.get('cookie') ?? '',
      },
      body: hasBody ? await request.text() : undefined,
    });

    const text = await res.text();
    if (res.status >= 500) {
      void ErrorCatch({
        error: new Error(`Upstream /api/${cleanSplat} returned ${res.status}`),
        code: res.status,
        context: 'api.proxy',
        request,
      });
    }
    const headers = new Headers({
      'Content-Type': res.headers.get('content-type') || 'application/json',
    });
    const proto = request.headers.get('x-forwarded-proto') || url.protocol.replace(':', '');
    const isHttps = proto === 'https';
    const rawSetCookies =
      typeof res.headers.getSetCookie === 'function'
        ? res.headers.getSetCookie()
        : res.headers.get('set-cookie')
          ? [res.headers.get('set-cookie')!]
          : [];
    for (const sc of rawSetCookies) {
      headers.append('Set-Cookie', isHttps ? sc : sc.replace(/;\s*Secure\b/gi, ''));
    }
    return new Response(text, {
      status: res.status,
      headers,
    });
  } catch (error) {
    void ErrorCatch({ error, code: 502, context: 'api.proxy', request });
    return Response.json(
      { status: 'error', error_message: 'Upstream API unavailable', data: null },
      { status: 502 },
    );
  }
}

export const loader = ({ request, params }: LoaderFunctionArgs) =>
  forward(request, params['*'] ?? '');

export const action = ({ request, params }: ActionFunctionArgs) =>
  forward(request, params['*'] ?? '');
