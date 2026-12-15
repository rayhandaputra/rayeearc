import type { LoaderFunctionArgs } from 'react-router';
import { defineActions } from '~/builder/action';
import { listPublicWishes, submitPublicWish } from '~/modules/invitation/store.server';
import { CreateWishSchema, type CreateWishInput } from './constant';

export const loader = async ({ request, params }: LoaderFunctionArgs) => {
  const slug = String(params.slug ?? '').trim();
  if (!slug) throw new Response('Undangan tidak ditemukan', { status: 404 });
  const wishes = await listPublicWishes(request, slug);
  return { wishes };
};

export const action = defineActions({
  'wish-submit': {
    can: 'public',
    schema: CreateWishSchema,
    honeypotField: 'website',
    rateLimit: { windowMs: 60_000, max: 5 },
    run: async (request, data, { params }) => {
      const slug = String(params.slug ?? '').trim();
      const wish = await submitPublicWish(request, slug, data as CreateWishInput);
      return { ok: true, wish };
    },
  },
});
