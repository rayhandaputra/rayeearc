import { data, type HeadersFunction, type LoaderFunctionArgs } from 'react-router';
import type { InvitationPageData } from './constant';
import { getInvitationCacheVersion, getPublicInvitationBySlug } from './store.server';
import { TEMPLATE_REGISTRY } from './templates/registry';

function sanitizeGuestName(raw: string | null): string {
  if (!raw) return 'Tamu Undangan';
  const cleaned = raw
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, 80);
  return cleaned || 'Tamu Undangan';
}

export const loader = async ({ request, params }: LoaderFunctionArgs) => {
  const slug = String(params.slug ?? '').trim();
  if (!slug) {
    throw new Response('Undangan tidak ditemukan', { status: 404 });
  }

  const found = await getPublicInvitationBySlug(request, slug);
  if (!found) {
    throw new Response('Undangan tidak ditemukan', { status: 404 });
  }

  const { invitation, wishes } = found;
  const isExpired =
    invitation.status === 'expired' ||
    (invitation.expiresAt ? new Date(invitation.expiresAt).getTime() < Date.now() : false);

  if (invitation.status !== 'published' || isExpired) {
    throw new Response('Undangan sudah tidak aktif atau belum dipublikasikan', {
      status: 410,
    });
  }

  const url = new URL(request.url);
  const guestName = sanitizeGuestName(url.searchParams.get('to'));
  const requestedTemplate = url.searchParams.get('template')?.trim() ?? '';
  const resolvedInvitation =
    requestedTemplate && requestedTemplate in TEMPLATE_REGISTRY
      ? { ...invitation, templateId: requestedTemplate, theme: {} }
      : invitation;

  const cacheVersion = getInvitationCacheVersion(invitation.slug);
  const payload: InvitationPageData = {
    invitation: resolvedInvitation,
    guestName,
    wishes,
  };

  return data(payload, {
    headers: {
      ETag: `W/"inv-${invitation.slug}-v${cacheVersion}"`,
    },
  });
};

export const headers: HeadersFunction = ({ loaderHeaders }) => {
  const out: Record<string, string> = {
    'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600',
    Vary: 'Accept-Encoding',
  };
  const etag = loaderHeaders.get('ETag');
  if (etag) out.ETag = etag;
  return out;
};
