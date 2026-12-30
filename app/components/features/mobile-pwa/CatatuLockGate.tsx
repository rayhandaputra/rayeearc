import { useState } from 'react';
import { BookOpenText, Delete, Fingerprint, ShieldCheck } from 'lucide-react';
import { markUnlockedNow, verifyBiometricUnlock, verifyPinCode } from '~/modules/auth/biometric-lock';

interface CatatuLockGateProps {
  userName: string;
  userEmail: string;
  onUnlocked: () => void;
  onSwitchAccount: () => void;
}

export function CatatuLockGate({
  userName,
  userEmail,
  onUnlocked,
  onSwitchAccount,
}: CatatuLockGateProps) {
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checkingBio, setCheckingBio] = useState(false);

  const initial = (userName || 'S').trim().charAt(0).toUpperCase();

  const handleDigit = (d: string) => {
    if (pin.length >= 4) return;
    const next = pin + d;
    setPin(next);
    setErrorMsg(null);
    if (next.length === 4) {
      if (verifyPinCode(next)) {
        markUnlockedNow();
        onUnlocked();
      } else {
        setErrorMsg('PIN 4-digit salah.');
        setTimeout(() => setPin(''), 350);
      }
    }
  };

  const handleBackspace = () => {
    setPin((p) => p.slice(0, -1));
    setErrorMsg(null);
  };

  const handleBiometric = async () => {
    setCheckingBio(true);
    setErrorMsg(null);
    const res = await verifyBiometricUnlock();
    setCheckingBio(false);
    if (res.ok) {
      onUnlocked();
    } else {
      setErrorMsg(res.error || 'Verifikasi biometrik gagal.');
    }
  };

  return (
    <div className="fixed inset-0 z-[80] mx-auto flex w-full max-w-md flex-col justify-between bg-[#FAF6F0] text-[#2B1E20]">
      {/* Top Bar + Account Pill */}
      <div className="space-y-4 px-5 pt-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E2D6C8] bg-white text-[#A63D17]">
              <BookOpenText className="h-4 w-4" />
            </div>
            <span className="text-[16px] font-bold tracking-tight">Nurafin</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DDF3E4] px-3 py-1 text-[11px] font-semibold text-[#1E6B43]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1E6B43]" /> Sesi tersimpan
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-[#E8DFD5] bg-white/85 px-3.5 py-2.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2D6C8] bg-[#F5EFE8] text-[13px] font-bold text-[#2B1E20]">
              {initial}
            </div>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-bold text-[#2B1E20]">{userName}</p>
              <p className="truncate text-[11px] text-[#6C625F]">{userEmail}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSwitchAccount}
            className="text-[12px] font-semibold text-[#A63D17]"
          >
            Ganti akun
          </button>
        </div>
      </div>

      {/* Editorial Center Heading */}
      <div className="px-6 py-4 text-center">
        <h1 className="font-serif text-[28px] font-bold tracking-tight text-[#2B1E20]">
          Halo, <span className="italic text-[#A63D17]">{userName}.</span>
        </h1>
        <p className="mx-auto mt-1.5 max-w-[260px] text-[12.5px] leading-relaxed text-[#6C625F]">
          Buka dengan Sidik Jari / Face ID atau masukkan PIN 4-digit untuk lanjut.
        </p>
        {errorMsg && <p className="mt-2 text-[12px] font-medium text-red-700">{errorMsg}</p>}
      </div>

      {/* Bottom White Sheet */}
      <div className="rounded-t-[28px] border-t border-[#E8DFD5] bg-white px-5 pt-5 pb-5 shadow-lg">
        <button
          type="button"
          disabled={checkingBio}
          onClick={() => void handleBiometric()}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#A63D17] py-3 text-[13.5px] font-semibold text-white shadow-sm disabled:opacity-60"
        >
          <Fingerprint className="h-4 w-4" />
          {checkingBio ? 'Memverifikasi...' : 'Buka dengan Biometrik'}
        </button>

        <div className="my-4 flex items-center gap-3 text-[11.5px] text-[#8B817C]">
          <div className="h-px flex-1 bg-[#EDE4DA]" />
          <span>atau masukkan PIN</span>
          <div className="h-px flex-1 bg-[#EDE4DA]" />
        </div>

        {/* 4 PIN Boxes */}
        <div className="mb-4 flex justify-center gap-3">
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < pin.length;
            return (
              <div
                key={idx}
                className={`flex h-12 w-12 items-center justify-center rounded-2xl border text-[18px] font-bold ${
                  filled
                    ? 'border-[#A63D17] bg-[#FBEAE3]/50 text-[#A63D17]'
                    : 'border-[#E2D6C8] bg-[#FAF6F0] text-[#2B1E20]'
                }`}
              >
                {filled ? '•' : ''}
              </div>
            );
          })}
        </div>

        {/* 3x4 Keypad */}
        <div className="grid grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => handleDigit(d)}
              className="rounded-2xl bg-[#FAF6F0] py-3 font-mono text-[17px] font-semibold text-[#2B1E20] active:bg-[#EFE6DC]"
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => void handleBiometric()}
            aria-label="Biometrik"
            className="flex items-center justify-center rounded-2xl bg-[#FAF6F0] py-3 text-[#A63D17] active:bg-[#EFE6DC]"
          >
            <Fingerprint className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="rounded-2xl bg-[#FAF6F0] py-3 font-mono text-[17px] font-semibold text-[#2B1E20] active:bg-[#EFE6DC]"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Hapus digit"
            className="flex items-center justify-center rounded-2xl bg-[#FAF6F0] py-3 text-[#2B1E20] active:bg-[#EFE6DC]"
          >
            <Delete className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-center gap-1.5 border-t border-[#F2EAE2] pt-3 text-[10.5px] text-[#6C625F]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#8B817C]" />
          <span>WebAuthn &amp; sessionStorage · Terkunci otomatis setelah 15m</span>
        </div>
      </div>
    </div>
  );
}
