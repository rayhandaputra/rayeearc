import type { LoaderFunction } from 'react-router';
import { getPermissions } from '~/builder/auth';

export const loader: LoaderFunction = async ({ request }) => {
  const permissions = await getPermissions(request);
  return Response.json({ permissions });
};
