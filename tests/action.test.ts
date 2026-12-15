import type { ActionFunctionArgs } from 'react-router';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { defineActions } from '~/builder/action';

const SampleSchema = z.object({
  guestName: z.string().trim().min(2, 'Nama minimal 2 karakter'),
  website: z.string().max(0).optional(),
});

function makeJsonRequest(body: Record<string, unknown>, ip = '10.0.0.1') {
  return new Request('http://localhost/u/anisa-fajar/rsvp', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': ip,
    },
    body: JSON.stringify(body),
  });
}

function makeActionArgs(
  request: Request,
  params: Record<string, string | undefined> = {},
): ActionFunctionArgs {
  return {
    request,
    params,
    context: {},
    url: new URL(request.url),
    pattern: '/u/:slug/rsvp',
  } as unknown as ActionFunctionArgs;
}

describe('builder/action defineActions', () => {
  it('returns 400 on unknown intent', async () => {
    const action = defineActions({
      ping: { can: 'public', run: async () => ({ ok: true }) },
    });

    const res = (await action(
      makeActionArgs(makeJsonRequest({ intent: 'unknown-intent' }), { slug: 'anisa-fajar' }),
    )) as Response;

    expect(res.status).toBe(400);
  });

  it('enforces RBAC permission for non-public actions', async () => {
    const action = defineActions({
      restricted: { can: 'superadmin.nuke', run: async () => ({ ok: true }) },
      allowed: { can: 'invitation.update', run: async () => ({ ok: true }) },
    });

    const forbidden = (await action(
      makeActionArgs(makeJsonRequest({ intent: 'restricted' })),
    )) as Response;
    expect(forbidden.status).toBe(403);

    const allowed = (await action(
      makeActionArgs(makeJsonRequest({ intent: 'allowed' })),
    )) as Response;
    expect(allowed.status).toBe(200);
  });

  it('rejects honeypot spam and invalid Zod payloads on public actions', async () => {
    const action = defineActions({
      submit: {
        can: 'public',
        schema: SampleSchema,
        honeypotField: 'website',
        run: async (_req, data) => ({ ok: true, data }),
      },
    });

    const botRes = (await action(
      makeActionArgs(
        makeJsonRequest({ intent: 'submit', guestName: 'Bot', website: 'https://spam.example' }),
        { slug: 'anisa-fajar' },
      ),
    )) as Response;
    expect(botRes.status).toBe(400);

    const invalidRes = (await action(
      makeActionArgs(makeJsonRequest({ intent: 'submit', guestName: 'A', website: '' }), {
        slug: 'anisa-fajar',
      }),
    )) as Response;
    expect(invalidRes.status).toBe(400);
    const body = await invalidRes.json();
    expect(body.error).toBe('Nama minimal 2 karakter');
  });

  it('enforces sliding-window rate limit per IP and slug', async () => {
    const action = defineActions({
      rsvp: {
        can: 'public',
        schema: SampleSchema,
        rateLimit: { windowMs: 60_000, max: 2 },
        run: async (_req, data) => ({ ok: true, data }),
      },
    });

    const ip = `203.0.113.${Math.floor(Math.random() * 200) + 1}`;
    const first = (await action(
      makeActionArgs(makeJsonRequest({ intent: 'rsvp', guestName: 'Budi' }, ip), {
        slug: 'slug-a',
      }),
    )) as Response;
    const second = (await action(
      makeActionArgs(makeJsonRequest({ intent: 'rsvp', guestName: 'Siti' }, ip), {
        slug: 'slug-a',
      }),
    )) as Response;
    const third = (await action(
      makeActionArgs(makeJsonRequest({ intent: 'rsvp', guestName: 'Tono' }, ip), {
        slug: 'slug-a',
      }),
    )) as Response;
    const otherSlug = (await action(
      makeActionArgs(makeJsonRequest({ intent: 'rsvp', guestName: 'Tono' }, ip), {
        slug: 'slug-b',
      }),
    )) as Response;

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(third.status).toBe(429);
    expect(otherSlug.status).toBe(200);
  });
});
