import { redirect, type LoaderFunction } from 'react-router';
import { api, getApiBaseUrl } from '~/builder/api';
import { getPermissions } from '~/builder/auth';
import { ErrorCatch } from '~/builder/error-catch';
import type { AuthSessionResponse, GlowInitialPayload } from '~/components/features/glow/types';
import { EMPTY_GLOW_PAYLOAD } from './constant';

async function checkMoneySession(request: Request): Promise<boolean> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) return true;
  try {
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { cookie: request.headers.get('cookie') ?? '' },
    });
    if (!res.ok) return false;
    const json = (await res.json()) as { data?: AuthSessionResponse };
    return Boolean(json?.data?.authenticated);
  } catch {
    return false;
  }
}

export const loader: LoaderFunction = async ({ request }) => {
  const permissions = await getPermissions(request);
  const pathname = new URL(request.url).pathname;

  if (pathname === '/glow/login') {
    return Response.json({
      initial: EMPTY_GLOW_PAYLOAD,
      permissions,
    });
  }

  let initial: GlowInitialPayload = EMPTY_GLOW_PAYLOAD;
  if (getApiBaseUrl()) {
    const ok = await checkMoneySession(request);
    if (!ok) {
      throw redirect('/glow/login');
    }
    try {
      const remote = await api.get<Partial<GlowInitialPayload>>(request, '/glow/bootstrap');
      if (remote && typeof remote === 'object') {
        initial = {
          ...EMPTY_GLOW_PAYLOAD,
          ...remote,
        };
      }
    } catch (error) {
      if (error instanceof Response && error.status === 401) {
        throw redirect('/glow/login');
      }
      void ErrorCatch({ error, code: 500, context: 'glow/loader', request });
    }
  }

  return Response.json({
    initial,
    permissions,
  });
};

export const moneyLoader: LoaderFunction = async (args) => {
  const ok = await checkMoneySession(args.request);
  if (!ok) {
    throw redirect('/glow/login');
  }
  return Response.json({});
};

export const loginLoader: LoaderFunction = async ({ request }) => {
  const ok = await checkMoneySession(request);
  if (ok) {
    throw redirect('/glow/money');
  }
  return Response.json({});
};
