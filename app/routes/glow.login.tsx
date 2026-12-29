import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { isGoogleSsoConfigured, signInWithGoogleIdToken } from '~/modules/auth/firebase-google';
import { moneyApi } from '~/modules/glow/api';

export { loginLoader as loader } from '~/modules/glow/server';

export default function GlowLoginPage() {
  const [searchParams] = useSearchParams();
  const nextRaw = searchParams.get('next') ?? '';
  const safeNext = nextRaw.startsWith('/') && !nextRaw.startsWith('//') ? nextRaw : '/glow/money';
  const [email, setEmail] = useState('suami@rayeearc.local');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    const res = await moneyApi.login({ email, password });
    setLoading(false);
    if (res.error) {
      setErrorMsg(res.error);
      return;
    }
    window.location.assign(safeNext);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f2ec] p-4">
      <div className="w-full max-w-sm rounded-[24px] border border-[#e5ded6] bg-[#faf8f5] p-6 shadow-sm">
        <h1 className="text-[20px] font-semibold text-[#2b1e20]">Portal Keuangan Keluarga</h1>
        <p className="mt-1 text-[12px] text-[#8b817c]">
          Masuk ke akun masing-masing untuk mengelola dompet & anggaran.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3">
          {errorMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
              {errorMsg}
            </div>
          )}

          <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[13px] text-[#2b1e20] outline-none focus:border-[#281c1d]"
            />
          </label>

          <label className="flex flex-col gap-1 text-[12px] font-medium text-[#4a413e]">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="rounded-xl border border-[#dfd7cf] bg-white px-3 py-2 text-[13px] text-[#2b1e20] outline-none focus:border-[#281c1d]"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-1 w-full rounded-xl bg-[#281c1d] py-2.5 text-[13px] font-semibold text-[#fffcfa] disabled:opacity-50"
          >
            {loading ? 'Masuk...' : 'Masuk ke Portal'}
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              setErrorMsg(null);
              const { idToken, error } = await signInWithGoogleIdToken();
              if (error || !idToken) {
                setLoading(false);
                setErrorMsg(error ?? 'Gagal login dengan Google.');
                return;
              }
              const res = await fetch('/api/auth/firebase-google', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id_token: idToken }),
              });
              const json = (await res.json().catch(() => null)) as {
                error_message?: string | null;
              } | null;
              setLoading(false);
              if (!res.ok) {
                setErrorMsg(json?.error_message || `Login Google gagal (${res.status})`);
                return;
              }
              window.location.assign(safeNext);
            }}
            className="w-full rounded-xl border border-[#dfd7cf] bg-white py-2.5 text-[13px] font-semibold text-[#2b1e20] hover:bg-[#f5f2ec] disabled:opacity-50"
          >
            {isGoogleSsoConfigured() ? 'Masuk cepat dengan Google' : 'Masuk dengan Google (perlu Client ID)'}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#ede7e0] pt-3 text-[11px] text-[#8b817c]">
          <button
            type="button"
            onClick={() => {
              setEmail('suami@rayeearc.local');
              setPassword('rayhan123');
            }}
            className="rounded-full border border-[#e3dcd5] bg-white px-2.5 py-1 hover:bg-[#efeae4]"
          >
            Isi Akun Suami
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail('istri@rayeearc.local');
              setPassword('istri123');
            }}
            className="rounded-full border border-[#e3dcd5] bg-white px-2.5 py-1 hover:bg-[#efeae4]"
          >
            Isi Akun Istri
          </button>
        </div>
      </div>
    </div>
  );
}
