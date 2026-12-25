import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, CheckCircle2, QrCode, RefreshCw, Trash2, Tv, XCircle } from 'lucide-react';

interface TvDeviceItem {
  id: string;
  device_name: string;
  approved_by: string;
  approved_on: string | null;
  last_seen_on: string | null;
  is_online: boolean;
}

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
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [devices, setDevices] = useState<TvDeviceItem[]>([]);
  const [loadingDevices, setLoadingDevices] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const loadDevices = async () => {
    setLoadingDevices(true);
    try {
      const res = await fetch('/api/tv/devices', { credentials: 'include' });
      const json = (await res.json()) as { data?: TvDeviceItem[] };
      if (res.ok && Array.isArray(json.data)) {
        setDevices(json.data);
      }
    } catch {
      // Abaikan jika gagal memuat daftar perangkat
    } finally {
      setLoadingDevices(false);
    }
  };

  const handleRevoke = async (id: string) => {
    setRevokingId(id);
    try {
      const res = await fetch(`/api/tv/devices/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        setDevices((prev) => prev.filter((d) => d.id !== id));
      }
    } finally {
      setRevokingId(null);
    }
  };

  useEffect(() => {
    void loadDevices();
  }, [done]);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    setCode(initialCode);
  }, [initialCode]);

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
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('Browser atau perangkat ini tidak mendukung akses kamera.');
      return;
    }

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

      const hasNativeDetector =
        typeof (window as unknown as { BarcodeDetector?: unknown }).BarcodeDetector !== 'undefined';
      const nativeDetector = hasNativeDetector
        ? new (
            window as unknown as {
              BarcodeDetector: new (opts: { formats: string[] }) => {
                detect: (src: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>;
              };
            }
          ).BarcodeDetector({ formats: ['qr_code'] })
        : null;

      const tick = async () => {
        const video = videoRef.current;
        if (!streamRef.current || !video) return;
        try {
          if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
            let rawValue: string | undefined;

            if (nativeDetector) {
              const barcodes = await nativeDetector.detect(video);
              rawValue = barcodes[0]?.rawValue;
            } else {
              const canvas = canvasRef.current ?? document.createElement('canvas');
              canvasRef.current = canvas;
              canvas.width = video.videoWidth;
              canvas.height = video.videoHeight;
              const ctx = canvas.getContext('2d', { willReadFrequently: true });
              if (ctx) {
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const decoded = jsQR(imgData.data, imgData.width, imgData.height);
                rawValue = decoded?.data;
              }
            }

            if (rawValue) {
              const extracted = extractQrCode(rawValue);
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
          window.setTimeout(() => void tick(), 250);
        }
      };

      window.setTimeout(() => void tick(), 350);
    } catch {
      stopCamera();
      setErrorMsg('Izin kamera ditolak atau kamera tidak tersedia. Gunakan input kode manual di bawah.');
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
                <div className="relative overflow-hidden rounded-2xl border border-[#9a3412]/40 bg-black">
                  <video ref={videoRef} playsInline muted className="aspect-square w-full object-cover" />
                  <div className="pointer-events-none absolute inset-8 rounded-2xl border-2 border-white/70" />
                </div>
                <p className="text-center text-[11.5px] text-[#78716c]">
                  Arahkan kamera ke QR Code di layar TV...
                </p>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="w-full rounded-xl border border-[#e6dfd5] bg-white py-2 text-[12.5px] font-medium text-[#57534e]"
                >
                  Tutup Kamera
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void startCameraScan()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#9a3412] py-3 text-[13px] font-semibold text-white shadow-sm hover:opacity-90"
              >
                <Camera className="h-4 w-4" />
                Buka Kamera & Scan QR TV
              </button>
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

      {/* PERANGKAT TV TERTAUT */}
      <div className="mt-4 rounded-3xl border border-[#e6dfd5] bg-[#faf8f5] p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f0e5de] text-[#9a3412]">
              <Tv className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-[14px] font-bold text-[#1c1917]">Perangkat TV Tertaut</h2>
              <p className="text-[11px] text-[#78716c]">
                Putuskan perangkat jika TV tidak lagi dipakai
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void loadDevices()}
            disabled={loadingDevices}
            className="flex items-center gap-1 rounded-xl border border-[#e6dfd5] bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-[#57534e] hover:bg-[#f7f3ed] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingDevices ? 'animate-spin' : ''}`} />
            Segarkan
          </button>
        </div>

        <div className="mt-3 space-y-2">
          {devices.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#e6dfd5] bg-white/60 px-3.5 py-4 text-center text-[12px] text-[#78716c]">
              {loadingDevices ? 'Memuat perangkat TV...' : 'Belum ada TV yang tertaut saat ini.'}
            </div>
          ) : (
            devices.map((dev) => (
              <div
                key={dev.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#e6dfd5] bg-white px-3.5 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[13px] font-semibold text-[#1c1917]">
                      {dev.device_name}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                        dev.is_online
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-[#eae4dc] text-[#57534e]'
                      }`}
                    >
                      {dev.is_online ? '• Online' : 'Offline'}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#78716c]">
                    Disetujui {dev.approved_by}
                    {dev.last_seen_on
                      ? ` · Aktif ${new Date(dev.last_seen_on).toLocaleString('id-ID', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}`
                      : ''}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={revokingId === dev.id}
                  onClick={() => void handleRevoke(dev.id)}
                  className="flex shrink-0 items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-[11.5px] font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {revokingId === dev.id ? 'Memutus...' : 'Putuskan'}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
