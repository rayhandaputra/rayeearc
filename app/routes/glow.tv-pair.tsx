import {
  redirect,
  useLoaderData,
  useSearchParams,
  type LoaderFunction,
  type ShouldRevalidateFunction,
} from 'react-router';
import { getApiBaseUrl } from '~/builder/api';
import type { AuthSessionResponse } from '~/components/features/glow/types';
import { TvQrScannerPanel } from '~/components/features/mobile-pwa';

export const shouldRevalidate: ShouldRevalidateFunction = ({ currentUrl, nextUrl }) =>
  currentUrl.search !== nextUrl.search;

export const loader: LoaderFunction = async ({ request }) => {
  const url = new URL(request.url);
  const nextPath = `${url.pathname}${url.search}`;
  const baseUrl = getApiBaseUrl();

  if (baseUrl) {
    try {
      const res = await fetch(`${baseUrl}/api/auth/me`, {
        headers: { cookie: request.headers.get('cookie') ?? '' },
      });
      if (!res.ok) {
        throw redirect(`/glow/login?next=${encodeURIComponent(nextPath)}`);
      }
      const json = (await res.json()) as { data?: AuthSessionResponse };
      if (!json?.data?.authenticated || !json.data.user) {
        throw redirect(`/glow/login?next=${encodeURIComponent(nextPath)}`);
      }
      return Response.json({
        user: json.data.user,
      });
    } catch (err) {
      if (err instanceof Response) throw err;
      throw redirect(`/glow/login?next=${encodeURIComponent(nextPath)}`);
    }
  }

  return Response.json({ user: null });
};

export default function GlowTvPairPage() {
  const { user } = useLoaderData<{
    user: { id: string; name: string; member_label: string; family_code: string } | null;
  }>();
  const [searchParams] = useSearchParams();
  const code = (searchParams.get('code') ?? '').trim();

  return <TvQrScannerPanel initialCode={code} user={user} />;
}
