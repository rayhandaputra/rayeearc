import type { ActionFunction } from 'react-router';
import { getPermissions } from './auth';

type Handler = (request: Request, data: Record<string, unknown>) => Promise<unknown>;

export const defineActions =
  (map: Record<string, { can: string; run: Handler }>): ActionFunction =>
  async ({ request }) => {
    const { intent, ...data } = Object.fromEntries(await request.formData());
    const item = map[String(intent)];
    if (!item) return Response.json({ error: 'Aksi tidak dikenal' }, { status: 400 });

    const permissions = await getPermissions(request);
    if (!permissions.includes(item.can)) {
      return Response.json({ error: 'Tidak diizinkan' }, { status: 403 });
    }

    try {
      return Response.json(await item.run(request, data));
    } catch (e) {
      if (e instanceof Response) throw e;
      return Response.json({ error: 'Gagal memproses' }, { status: 500 });
    }
  };
