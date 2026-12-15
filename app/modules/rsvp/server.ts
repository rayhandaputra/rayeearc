import { defineActions } from '~/builder/action';
import { submitPublicRsvp } from '~/modules/invitation/store.server';
import { CreateRsvpSchema, type CreateRsvpInput } from './constant';

export const action = defineActions({
  'rsvp-submit': {
    can: 'public',
    schema: CreateRsvpSchema,
    honeypotField: 'website',
    rateLimit: { windowMs: 60_000, max: 5 },
    run: async (request, data, { params }) => {
      const slug = String(params.slug ?? '').trim();
      const rsvp = await submitPublicRsvp(request, slug, data as CreateRsvpInput);
      return { ok: true, rsvp };
    },
  },
});
