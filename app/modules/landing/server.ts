import type { LoaderFunction } from 'react-router';
import { getPermissions } from '~/builder/auth';
import { INITIAL_LANDING_PAYLOAD } from './constant';

export const loader: LoaderFunction = async ({ request }) => {
  const permissions = await getPermissions(request);

  return Response.json({
    initial: INITIAL_LANDING_PAYLOAD,
    permissions,
  });
};