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
  const target = `${baseUrl}/glow/${cleanSplat}${url.search}`;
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
        error: new Error(`Upstream /glow/${cleanSplat} returned ${res.status}`),
        code: res.status,
        context: 'api.glow',
        request,
      });
    }
    return new Response(text, {
      status: res.status,
      headers: {
        'Content-Type': res.headers.get('content-type') || 'application/json',
      },
    });
  } catch (error) {
    void ErrorCatch({ error, code: 502, context: 'api.glow', request });
    return Response.json(
      { status: 'error', error_message: 'Upstream glow API unavailable', data: null },
      { status: 502 },
    );
  }
}

export const loader = ({ request, params }: LoaderFunctionArgs) =>
  forward(request, params['*'] ?? '');

export const action = ({ request, params }: ActionFunctionArgs) =>
  forward(request, params['*'] ?? '');
