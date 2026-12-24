import type { LoaderFunction } from 'react-router';
import { api, getApiBaseUrl } from '~/builder/api';
import { getPermissions } from '~/builder/auth';
import { ErrorCatch } from '~/builder/error-catch';
import type { GlowInitialPayload } from '~/components/features/glow/types';
import { EMPTY_GLOW_PAYLOAD } from './constant';

export const loader: LoaderFunction = async ({ request }) => {
  const permissions = await getPermissions(request);

  let initial: GlowInitialPayload = EMPTY_GLOW_PAYLOAD;
  if (getApiBaseUrl()) {
    try {
      const remote = await api.get<Partial<GlowInitialPayload>>(request, '/glow/bootstrap');
      if (remote && typeof remote === 'object') {
        initial = {
          ...EMPTY_GLOW_PAYLOAD,
          ...remote,
        };
      }
    } catch (error) {
      void ErrorCatch({ error, code: 500, context: 'glow/loader', request });
    }
  }

  return Response.json({
    initial,
    permissions,
  });
};
