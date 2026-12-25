import { useState } from 'react';
import { redirect, useLoaderData, useSearchParams, type LoaderFunction } from 'react-router';
import { getApiBaseUrl } from '~/builder/api';
import type { AuthSessionResponse } from '~/components/features/glow/types';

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

  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleApprove = async () => {
    if (!code || submitting || done) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/tv/auth/qr/approve', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qr_id: code }),
      });
      const json = (await res.json().catch(() => null)) as {
        status?: string;
        error_message?: string | null;
      } | null;
      if (!res.ok || json?.status === 'error') {
        setErrorMsg(json?.error_message || `Gagal menghubungkan TV (${res.status})`);
        setSubmitting(false);
        return;
      }
      setDone(true);
    } catch {
      setErrorMsg('Koneksi gagal, coba lagi');
    }
    setSubmitting(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4efe8] p-4">
      <div className="w-full max-w-sm rounded-[24px] border border-[#e6dfd5] bg-[#fcfbf9] p-6 shadow-sm">
        <h1 className="text-[19px] font-semibold text-[#1c1917]">Hubungkan TV Dashboard</h1>
        <p className="mt-1 text-[12.5px] text-[#78716c]">
          TV akan menampilkan data keuangan keluarga{' '}
          <strong className="text-[#1c1917]">{user?.family_code ?? '-'}</strong> secara otomatis
          (mode lihat saja).
        </p>

        {!code ? (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[12.5px] text-red-700">
            Kode QR tidak ditemukan di tautan ini. Silakan scan ulang QR di layar TV.
          </div>
        ) : done ? (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-[13px] text-emerald-800">
            <p className="font-semibold">TV berhasil terhubung!</p>
            <p className="mt-1 text-[12px]">
              Silakan lihat layar TV Anda, dashboard akan terbuka dalam beberapa detik.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            <div className="rounded-xl border border-[#e6dfd5] bg-[#f7f3ed] px-3.5 py-2.5 text-[12px] text-[#57534e]">
              <div>
                Akun: <strong className="text-[#1c1917]">{user?.name}</strong> (
                {user?.member_label})
              </div>
              <div className="mt-0.5 truncate">Kode: {code}</div>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
                {errorMsg}
              </div>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleApprove()}
              className="w-full rounded-xl bg-[#9a3412] py-2.5 text-[13px] font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? 'Menghubungkan...' : 'Hubungkan TV Sekarang'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
