import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';
import { getApiBaseUrl } from '~/builder/api';

async function forward(request: Request, splat: string) {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    return Response.json(
      { status: 'error', error_message: 'Backend API_URL is not configured', data: null },
      { status: 503 },
    );
  }

  const url = new URL(request.url);
  const target = `${baseUrl}/glow/${splat}${url.search}`;
  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';

  const res = await fetch(target, {
    method: request.method,
    headers: {
      'Content-Type': request.headers.get('content-type') || 'application/json',
    },
    body: hasBody ? await request.text() : undefined,
  });

  const text = await res.text();
  return new Response(text, {
    status: res.status,
    headers: {
      'Content-Type': res.headers.get('content-type') || 'application/json',
    },
  });
}

export const loader = ({ request, params }: LoaderFunctionArgs) =>
  forward(request, params['*'] ?? '');

export const action = ({ request, params }: ActionFunctionArgs) =>
  forward(request, params['*'] ?? '');
