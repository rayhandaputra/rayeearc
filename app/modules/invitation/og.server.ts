import type { LoaderFunctionArgs } from 'react-router';
import { getInvitationCacheVersion, getPublicInvitationBySlug } from './store.server';
import { getTemplateEntry } from './templates/registry';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeGuestText(raw: string | null): string {
  if (!raw) return 'Tamu Undangan';
  const cleaned = raw
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, 60);
  return cleaned || 'Tamu Undangan';
}

export const ogImageLoader = async ({ request, params }: LoaderFunctionArgs) => {
  const slug = String(params.slug ?? '').trim();
  const found = slug ? await getPublicInvitationBySlug(request, slug) : null;

  if (!found || found.invitation.status !== 'published') {
    throw new Response('Undangan tidak ditemukan', { status: 404 });
  }

  const { invitation } = found;
  const template = getTemplateEntry(invitation.templateId);
  const bg = escapeXml(invitation.theme.bg || template.theme.bg || '#fbf8f3');
  const surface = escapeXml(invitation.theme.surface || template.theme.surface || '#ffffff');
  const accent = escapeXml(invitation.theme.accent || template.theme.accent || '#8c5e3c');
  const ink = escapeXml(invitation.theme.ink || template.theme.ink || '#2d241f');
  const muted = escapeXml(invitation.theme.muted || template.theme.muted || '#6f6259');
  const border = escapeXml(invitation.theme.border || template.theme.border || '#e7ddd2');

  const url = new URL(request.url);
  const guest = escapeXml(sanitizeGuestText(url.searchParams.get('to')));
  const couple = escapeXml(
    `${invitation.data.couple.bride.nickname} & ${invitation.data.couple.groom.nickname}`,
  );
  const tagline = escapeXml(invitation.data.cover.tagline.slice(0, 80));
  const firstEvent = invitation.data.events[0];
  const eventLine = escapeXml(
    firstEvent ? `${firstEvent.date} · ${firstEvent.venue}` : 'Save The Date',
  );
  const version = getInvitationCacheVersion(invitation.slug);

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${bg}" />
  <rect x="48" y="48" width="1104" height="534" rx="28" fill="${surface}" stroke="${border}" stroke-width="2" />
  <rect x="72" y="72" width="1056" height="486" rx="20" fill="none" stroke="${accent}" stroke-opacity="0.25" stroke-width="1.5" />
  <text x="600" y="160" text-anchor="middle" font-family="Georgia, serif" font-size="22" letter-spacing="6" fill="${accent}">UNDANGAN PERNIKAHAN</text>
  <text x="600" y="295" text-anchor="middle" font-family="Georgia, serif" font-size="84" font-weight="bold" fill="${ink}">${couple}</text>
  <text x="600" y="362" text-anchor="middle" font-family="system-ui, sans-serif" font-size="26" fill="${muted}">${tagline}</text>
  <line x1="420" y1="406" x2="780" y2="406" stroke="${border}" stroke-width="2" />
  <text x="600" y="458" text-anchor="middle" font-family="system-ui, sans-serif" font-size="24" fill="${ink}">${eventLine}</text>
  <text x="600" y="514" text-anchor="middle" font-family="system-ui, sans-serif" font-size="20" fill="${muted}">Kepada Yth. ${guest}</text>
</svg>`;

  return new Response(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=900, stale-while-revalidate=1800',
      ETag: `"og-${invitation.slug}-v${version}"`,
    },
  });
};
