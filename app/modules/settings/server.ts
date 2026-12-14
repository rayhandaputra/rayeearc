import type { LoaderFunction } from 'react-router';
import { getPermissions } from '~/builder/auth';
import { APP_VERSION } from './constant';

export const loader: LoaderFunction = async ({ request }) => {
  const permissions = await getPermissions(request);
  return Response.json({
    version: APP_VERSION,
    permissions,
  });
};
