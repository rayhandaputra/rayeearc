import type { LoaderFunctionArgs } from 'react-router';
import { describe, expect, it } from 'vitest';
import { SEED_INVITATION, type InvitationPageData } from '~/modules/invitation/constant';
import { ogImageLoader } from '~/modules/invitation/og.server';
import { loader } from '~/modules/invitation/server';
import {
  createUserInvitation,
  getInvitationCacheVersion,
  updateUserInvitation,
} from '~/modules/invitation/store.server';

function makeLoaderArgs(
  request: Request,
  params: Record<string, string | undefined>,
): LoaderFunctionArgs {
  return {
    request,
    params,
    context: {},
    url: new URL(request.url),
    pattern: '/u/:slug',
  } as unknown as LoaderFunctionArgs;
}

function unwrapData<T>(result: unknown): { data: T; headers?: HeadersInit } {
  if (
    result &&
    typeof result === 'object' &&
    'type' in result &&
    (result as { type: string }).type === 'DataWithResponseInit'
  ) {
    const wrapped = result as unknown as { data: T; init?: { headers?: HeadersInit } };
    return { data: wrapped.data, headers: wrapped.init?.headers };
  }
  return { data: result as T };
}

describe('invitation loader, sanitization, cache invalidation & OG card', () => {
  it('loads published seed invitation, sanitizes ?to= guest name, and emits ETag', async () => {
    const req = new Request('http://localhost/u/anisa-fajar?to=<script>Budi</script>');
    const raw = await loader(makeLoaderArgs(req, { slug: 'anisa-fajar' }));
    const { data, headers } = unwrapData<InvitationPageData>(raw);

    expect(data.invitation.slug).toBe('anisa-fajar');
    expect(data.guestName).not.toContain('<');
    expect(data.guestName).not.toContain('>');
    expect(headers).toBeDefined();
  });

  it('switches preview template when ?template= is valid', async () => {
    const req = new Request('http://localhost/u/anisa-fajar?template=modern-minimal');
    const raw = await loader(makeLoaderArgs(req, { slug: 'anisa-fajar' }));
    const { data } = unwrapData<InvitationPageData>(raw);

    expect(data.invitation.templateId).toBe('modern-minimal');
    expect(data.invitation.theme).toEqual({});

    const royalReq = new Request('http://localhost/u/anisa-fajar?template=royal-champagne');
    const royalRaw = await loader(makeLoaderArgs(royalReq, { slug: 'anisa-fajar' }));
    const { data: royalData } = unwrapData<InvitationPageData>(royalRaw);
    expect(royalData.invitation.templateId).toBe('royal-champagne');
  });

  it('throws 404 for unknown slug and 410 for draft/expired invitations', async () => {
    await expect(
      loader(makeLoaderArgs(new Request('http://localhost/u/tidak-ada'), { slug: 'tidak-ada' })),
    ).rejects.toSatisfy((err: unknown) => err instanceof Response && err.status === 404);

    const draftSlug = `draft-test-${Date.now()}`;
    const created = await createUserInvitation(
      new Request('http://localhost/invitations/dashboard'),
      'user-test',
      {
        slug: draftSlug,
        templateId: 'floral-classic',
        status: 'draft',
        expiresAt: null,
        data: SEED_INVITATION.data,
        theme: {},
      },
    );

    await expect(
      loader(makeLoaderArgs(new Request(`http://localhost/u/${draftSlug}`), { slug: draftSlug })),
    ).rejects.toSatisfy((err: unknown) => err instanceof Response && err.status === 410);

    const beforeVersion = getInvitationCacheVersion(draftSlug);
    await updateUserInvitation(
      new Request(`http://localhost/invitations/dashboard/${created.id}`),
      created.id,
      { status: 'published' },
    );
    expect(getInvitationCacheVersion(draftSlug)).toBeGreaterThan(beforeVersion);

    const publishedRaw = await loader(
      makeLoaderArgs(new Request(`http://localhost/u/${draftSlug}`), { slug: draftSlug }),
    );
    const { data } = unwrapData<InvitationPageData>(publishedRaw);
    expect(data.invitation.status).toBe('published');
  });

  it('renders XML-escaped SVG OpenGraph card for /u/:slug/og', async () => {
    const res = await ogImageLoader(
      makeLoaderArgs(
        new Request('http://localhost/u/anisa-fajar/og?to=Budi%20%26%20Keluarga'),
        { slug: 'anisa-fajar' },
      ),
    );

    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('image/svg+xml');
    const svg = await res.text();
    expect(svg).toContain('Anisa &amp; Fajar');
    expect(svg).toContain('Kepada Yth. Budi &amp; Keluarga');
  });
});
