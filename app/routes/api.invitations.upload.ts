import type { ActionFunctionArgs } from 'react-router';
import { z } from 'zod';
import { getPermissions } from '~/builder/auth';

const PresignUploadSchema = z.object({
  fileName: z.string().trim().min(1).max(160),
  contentType: z.string().trim().min(3).max(80),
});

export const action = async ({ request }: ActionFunctionArgs) => {
  const permissions = await getPermissions(request);
  if (!permissions.includes('invitation.update')) {
    return Response.json({ error: 'Tidak diizinkan' }, { status: 403 });
  }

  const raw = (await request.json().catch(() => ({}))) as unknown;
  const parsed = PresignUploadSchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json({ error: 'Permintaan upload tidak valid' }, { status: 400 });
  }

  const safeName = parsed.data.fileName.replace(/[^a-zA-Z0-9._-]/g, '-');
  const key = `invitations/${Date.now()}-${safeName}`;
  const s3PublicBase = process.env.R2_PUBLIC_BASE_URL || '';

  return Response.json({
    mode: s3PublicBase ? 's3' : 'inline-preview',
    key,
    uploadUrl: s3PublicBase ? `${s3PublicBase}/${key}` : '',
    publicUrl: s3PublicBase ? `${s3PublicBase}/${key}` : '',
  });
};
