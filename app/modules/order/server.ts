import type { LoaderFunction } from 'react-router';
import { api } from '~/builder/api';
import { getPermissions } from '~/builder/auth';
import { defineActions } from '~/builder/action';
import { ORDER_API, type Order } from './constant';

export const loader: LoaderFunction = async ({ request }) => {
  const permissions = await getPermissions(request);
  if (!permissions.includes('order.read')) {
    throw new Response('Tidak diizinkan', { status: 403 });
  }
  return Response.json({
    orders: await api.get<Order[]>(request, ORDER_API.LIST),
    permissions,
  });
};

export const action = defineActions({
  'order-create': {
    can: 'order.create',
    run: (request, data) => api.post(request, ORDER_API.CREATE, data),
  },
});
