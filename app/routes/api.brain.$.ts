import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';
import { getApiBaseUrl } from '~/builder/api';
import { ErrorCatch } from '~/builder/error-catch';

interface IncomingUIMessage {
  role?: 'user' | 'assistant' | 'system';
  content?: string;
  parts?: Array<{ type?: string; text?: string }>;
}

function normalizeAgentPayload(rawBody: string): string {
  try {
    const parsed = JSON.parse(rawBody) as {
      messages?: IncomingUIMessage[];
      domainSlug?: string;
    };
    if (!Array.isArray(parsed.messages)) return rawBody;

    const messages = parsed.messages
      .map((msg) => {
        const textFromParts = Array.isArray(msg.parts)
          ? msg.parts
              .filter((p) => p.type === 'text' && typeof p.text === 'string')
              .map((p) => p.text)
              .join('')
          : '';
        const content = (msg.content ?? textFromParts).trim();
        if (!content || !msg.role) return null;
        return { role: msg.role, content };
      })
      .filter((m): m is { role: 'user' | 'assistant' | 'system'; content: string } => m !== null);

    return JSON.stringify({
      messages,
      ...(parsed.domainSlug ? { domainSlug: parsed.domainSlug } : {}),
    });
  } catch {
    return rawBody;
  }
}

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
  const target = `${baseUrl.replace(/\/+$/, '')}/${cleanSplat}${url.search}`;
  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';

  let bodyText: string | undefined = undefined;
  if (hasBody) {
    const raw = await request.text();
    bodyText =
      cleanSplat === 'agent/chat' && request.method === 'POST'
        ? normalizeAgentPayload(raw)
        : raw;
  }

  try {
    const res = await fetch(target, {
      method: request.method,
      headers: {
        'Content-Type': request.headers.get('content-type') || 'application/json',
        cookie: request.headers.get('cookie') ?? '',
      },
      body: bodyText,
    });

    if (res.status >= 500) {
      void ErrorCatch({
        error: new Error(`Upstream /${cleanSplat} returned ${res.status}`),
        code: res.status,
        context: 'api.brain',
        request,
      });
    }

    const headers = new Headers();
    const contentType = res.headers.get('content-type');
    if (contentType) headers.set('Content-Type', contentType);
    const streamHeader = res.headers.get('x-vercel-ai-ui-message-stream');
    if (streamHeader) headers.set('x-vercel-ai-ui-message-stream', streamHeader);
    const cacheControl = res.headers.get('cache-control');
    if (cacheControl) headers.set('Cache-Control', cacheControl);

    return new Response(res.body, {
      status: res.status,
      headers,
    });
  } catch (error) {
    void ErrorCatch({ error, code: 502, context: 'api.brain', request });
    return Response.json(
      { status: 'error', error_message: 'Upstream brain API unavailable', data: null },
      { status: 502 },
    );
  }
}

export const loader = ({ request, params }: LoaderFunctionArgs) =>
  forward(request, params['*'] ?? '');

export const action = ({ request, params }: ActionFunctionArgs) =>
  forward(request, params['*'] ?? '');
