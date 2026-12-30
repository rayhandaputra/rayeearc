import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { BookOpenText, Fingerprint, Lock, Wallet } from 'lucide-react';
import {
  getGoogleRedirectIdToken,
  signInWithGoogleIdToken,
} from '~/modules/auth/firebase-google';
import { moneyApi } from '~/modules/glow/api';

export { loginLoader as loader } from '~/modules/glow/server';

export default function GlowLoginPage() {
  const [searchParams] = useSearchParams();
  const nextRaw = searchParams.get('next') ?? '';
  const safeNext = nextRaw.startsWith('/') && !nextRaw.startsWith('//') ? nextRaw : '/glow/money';

  const [email, setEmail] = useState('rayhandaputra10@gmail.com');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const exchangeFirebaseToken = async (idToken: string) => {
    setLoading(true);
    setErrorMsg(null);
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
  };

  useEffect(() => {
    void getGoogleRedirectIdToken().then((idToken) => {
      if (idToken) void exchangeFirebaseToken(idToken);
    });
  }, []);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setErrorMsg(null);
    const { idToken, redirecting, error } = await signInWithGoogleIdToken();
    if (redirecting) return;
    if (error || !idToken) {
      setLoading(false);
      setErrorMsg(error ?? 'Login Google gagal.');
      return;
    }
    await exchangeFirebaseToken(idToken);
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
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
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-between bg-[#FAF6F0] text-[#2B1E20]">
      {/* Top Bar */}
      <div className="px-5 pt-5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E2D6C8] bg-white text-[#A63D17]">
            <BookOpenText className="h-4 w-4" />
          </div>
          <span className="text-[16px] font-bold tracking-tight">Nurafin</span>
        </div>
      </div>

      {/* Editorial Hero */}
      <div className="px-6 py-6">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#6C625F]">
          KEUANGAN PRIBADI &amp; KELUARGA
        </p>
        <h1 className="mt-2 font-serif text-[34px] font-bold leading-[1.12] tracking-tight text-[#2B1E20]">
          Catat keuangan
          <br />
          lebih <span className="italic text-[#A63D17]">tenang.</span>
        </h1>
        <p className="mt-3 text-[13.5px] leading-relaxed text-[#6C625F]">
          Satu langkah masuk dengan Google. Tanpa kata sandi terpisah, langsung terhubung ke pos
          anggaran Suami &amp; Istri.
        </p>

        <div className="mt-5 divide-y divide-[#EDE4DA] rounded-[20px] border border-[#E8DFD5] bg-white/80">
          <div className="flex items-center gap-3 px-4 py-3 text-[12.5px] text-[#2B1E20]">
            <Wallet className="h-4 w-4 shrink-0 text-[#A63D17]" />
            <span>Cashflow riil &amp; klaim lintas aktor bebas ganda</span>
          </div>
          <div className="flex items-center gap-3 px-4 py-3 text-[12.5px] text-[#2B1E20]">
            <Fingerprint className="h-4 w-4 shrink-0 text-[#A63D17]" />
            <span>Buka ulang sekejap pakai Biometrik atau PIN</span>
          </div>
        </div>
      </div>

      {/* Bottom White Sheet */}
      <div className="rounded-t-[28px] border-t border-[#E8DFD5] bg-white px-5 pt-5 pb-6 shadow-lg">
        {errorMsg && (
          <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleManualSubmit} className="space-y-2.5">
          <div className="flex items-center justify-between text-[11px] text-[#6C625F]">
            <span className="font-semibold uppercase tracking-wide">Masuk dengan Email</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setEmail('rayhandaputra10@gmail.com');
                  setPassword('');
                }}
                className="rounded-full border border-[#E2D6C8] bg-[#FAF6F0] px-2.5 py-0.5 font-medium text-[#2B1E20]"
              >
                Suami
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('salsabilahnur662@gmail.com');
                  setPassword('');
                }}
                className="rounded-full border border-[#E2D6C8] bg-[#FAF6F0] px-2.5 py-0.5 font-medium text-[#2B1E20]"
              >
                Istri
              </button>
            </div>
          </div>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="Email (mis. rayhandaputra10@gmail.com)"
            className="w-full rounded-2xl border border-[#E2D6C8] bg-[#FAF6F0] px-3.5 py-2.5 text-[13px] outline-none focus:border-[#A63D17]"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Password"
            className="w-full rounded-2xl border border-[#E2D6C8] bg-[#FAF6F0] px-3.5 py-2.5 text-[13px] outline-none focus:border-[#A63D17]"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#A63D17] py-3 text-[14px] font-semibold text-white shadow-sm disabled:opacity-55"
          >
            {loading ? 'Masuk...' : 'Masuk ke Nurafin'}
          </button>
        </form>

        <div className="my-3.5 flex items-center gap-3 text-[11px] text-[#8B817C]">
          <div className="h-px flex-1 bg-[#EDE4DA]" />
          <span>atau</span>
          <div className="h-px flex-1 bg-[#EDE4DA]" />
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => void handleGoogleLogin()}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-[#E2D6C8] bg-[#FAF6F0] py-2.5 text-[13px] font-semibold text-[#2B1E20] disabled:opacity-55"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-extrabold text-[#A63D17]">
            G
          </span>
          Masuk cepat dengan Google
        </button>

        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#6C625F]">
          <Lock className="h-3 w-3" />
          Sesi keluarga tersimpan 30 hari di perangkat ini
        </p>
      </div>
    </div>
  );
}
