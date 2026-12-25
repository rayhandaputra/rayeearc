import { useEffect, useRef, useState } from 'react';
import { Camera, CheckCircle2, QrCode, XCircle } from 'lucide-react';

interface TvQrScannerPanelProps {
  initialCode?: string;
  user: { id: string; name: string; member_label: string; family_code: string } | null;
}

function extractQrCode(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('tvqr_')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    return (parsed.searchParams.get('code') ?? '').trim();
  } catch {
    const match = trimmed.match(/tvqr_[A-Za-z0-9]+/);
    return match ? match[0] : trimmed;
  }
}

export function TvQrScannerPanel({ initialCode = '', user }: TvQrScannerPanelProps) {
  const [code, setCode] = useState(initialCode);
  const [manualInput, setManualInput] = useState('');
  const [scanning, setScanning] = useState(false);
  const [cameraSupported, setCameraSupported] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    setCode(initialCode);
  }, [initialCode]);

  useEffect(() => {
    const hasCamera =
      typeof navigator !== 'undefined' &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof (window as unknown as { BarcodeDetector?: unknown }).BarcodeDetector !== 'undefined';
    setCameraSupported(hasCamera);
  }, []);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setScanning(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startCameraScan = async () => {
    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setScanning(true);

      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });

      const DetectorCtor = (
        window as unknown as {
          BarcodeDetector: new (opts: { formats: string[] }) => {
            detect: (src: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>;
          };
        }
      ).BarcodeDetector;
      const detector = new DetectorCtor({ formats: ['qr_code'] });

      const tick = async () => {
        if (!streamRef.current || !videoRef.current) return;
        try {
          if (videoRef.current.readyState >= 2) {
            const barcodes = await detector.detect(videoRef.current);
            const raw = barcodes[0]?.rawValue;
            if (raw) {
              const extracted = extractQrCode(raw);
              if (extracted) {
                stopCamera();
                setCode(extracted);
                return;
              }
            }
          }
        } catch {
          // ignore transient frame read errors
        }
        if (streamRef.current) {
          window.setTimeout(() => void tick(), 300);
        }
      };

      window.setTimeout(() => void tick(), 400);
    } catch {
      stopCamera();
      setErrorMsg('Kamera tidak dapat diakses. Gunakan input kode manual di bawah.');
    }
  };

  const handleApprove = async (targetCode: string) => {
    const cleanCode = targetCode.trim();
    if (!cleanCode || submitting || done) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/tv/auth/qr/approve', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qr_id: cleanCode }),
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
    <div className="mx-auto w-full max-w-md space-y-4">
      <div className="rounded-[24px] border border-[#e6dfd5] bg-[#fcfbf9] p-5 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#9a3412]/10 text-[#9a3412]">
            <QrCode className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-[17px] font-semibold text-[#1c1917]">Hubungkan TV Dashboard</h1>
            <p className="text-[12px] text-[#78716c]">
              Keluarga:{' '}
              <strong className="text-[#1c1917]">{user?.family_code ?? 'Terhubung'}</strong>
            </p>
          </div>
        </div>

        {done ? (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-[13px] text-emerald-800">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4" />
              TV berhasil terhubung!
            </div>
            <p className="mt-1 text-[12px]">
              Silakan lihat layar TV Anda, dashboard akan terbuka dalam beberapa detik.
            </p>
            <button
              type="button"
              onClick={() => {
                setDone(false);
                setCode('');
                setManualInput('');
              }}
              className="mt-3 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-[12px] font-medium text-emerald-800"
            >
              Scan TV Lain
            </button>
          </div>
        ) : code ? (
          <div className="mt-5 space-y-3">
            <div className="rounded-xl border border-[#e6dfd5] bg-[#f7f3ed] px-3.5 py-2.5 text-[12px] text-[#57534e]">
              {user && (
                <div>
                  Akun: <strong className="text-[#1c1917]">{user.name}</strong> ({user.member_label})
                </div>
              )}
              <div className="mt-0.5 truncate">Kode TV: {code}</div>
            </div>

            {errorMsg && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
                <XCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleApprove(code)}
                className="flex-1 rounded-xl bg-[#9a3412] py-2.5 text-[13px] font-semibold text-white hover:opacity-90 disabled:opacity-50"
              >
                {submitting ? 'Menghubungkan...' : 'Hubungkan TV Sekarang'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCode('');
                  setErrorMsg(null);
                }}
                className="rounded-xl border border-[#e6dfd5] bg-white px-3.5 py-2.5 text-[12px] font-medium text-[#57534e]"
              >
                Ulang
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {scanning ? (
              <div className="space-y-2.5">
                <div className="overflow-hidden rounded-2xl border border-[#e6dfd5] bg-black">
                  <video ref={videoRef} playsInline muted className="aspect-square w-full object-cover" />
                </div>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="w-full rounded-xl border border-[#e6dfd5] bg-white py-2 text-[12.5px] font-medium text-[#57534e]"
                >
                  Tutup Kamera
                </button>
              </div>
            ) : (
              cameraSupported && (
                <button
                  type="button"
                  onClick={() => void startCameraScan()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#9a3412] py-3 text-[13px] font-semibold text-white shadow-sm hover:opacity-90"
                >
                  <Camera className="h-4 w-4" />
                  Buka Kamera & Scan QR TV
                </button>
              )
            )}

            <div className="space-y-2 border-t border-[#ede7df] pt-3">
              <label className="block text-[11.5px] font-medium text-[#78716c]">
                Atau masukkan kode QR (`tvqr_...`)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  placeholder="tvqr_..."
                  className="min-w-0 flex-1 rounded-xl border border-[#e6dfd5] bg-white px-3 py-2 text-[13px] text-[#1c1917] outline-none focus:border-[#9a3412]"
                />
                <button
                  type="button"
                  disabled={!manualInput.trim()}
                  onClick={() => {
                    const extracted = extractQrCode(manualInput);
                    if (extracted) setCode(extracted);
                  }}
                  className="rounded-xl bg-[#1c1917] px-4 py-2 text-[12.5px] font-semibold text-white disabled:opacity-40"
                >
                  Lanjut
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
                {errorMsg}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
