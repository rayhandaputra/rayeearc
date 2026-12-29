import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import {
  BookOpen,
  Bot,
  Briefcase,
  Calendar,
  Download,
  Fingerprint,
  LayoutGrid,
  LogOut,
  QrCode,
  Sun,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { GlowInitialPayload } from '~/components/features/glow/types';
import { GlowProvider, useGlowStore } from '~/components/features/glow/ui/glow-context';
import { GlowNotebookView } from '~/components/features/glow/ui/glow-notebook';
import {
  disableBiometricLock,
  enableBiometricLock,
  isBiometricLockEnabled,
  isBiometricSupported,
  shouldShowLockGate,
} from '~/modules/auth/biometric-lock';
import { moneyApi } from '~/modules/glow/api';
import { CatatuLockGate } from './CatatuLockGate';
import { GlowSettingsCatalog } from './GlowSettingsCatalog';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const PAGE_TITLES: Record<string, string> = {
  '/glow/money': 'Keuangan',
  '/glow/notebook': 'Notebook',
  '/glow/tv-pair': 'Scan TV',
  '/glow/work': 'Kerja',
  '/glow': 'Hari Ini',
  '/glow/calendar': 'Kalender',
  '/glow/user': 'Pengelola',
  '/glow/brain': 'AI Brain',
};

function MobilePwaShellInner() {
  const { state } = useGlowStore();
  const location = useLocation();
  const navigate = useNavigate();

  const [moreOpen, setMoreOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [bioLocked, setBioLocked] = useState(() => shouldShowLockGate());
  const [bioEnabled, setBioEnabled] = useState(() => isBiometricLockEnabled());
  const [bioMsg, setBioMsg] = useState<string | null>(null);
  const [gateUser, setGateUser] = useState<{ name: string; email: string }>({
    name: 'Suami',
    email: 'suami@keluarga.id',
  });

  useEffect(() => {
    if (!bioLocked) return;
    void fetch('/api/auth/me')
      .then((r) => r.json().catch(() => null))
      .then(
        (
          json: {
            data?: { user?: { name?: string; member_label?: string; email?: string | null } };
            user?: { name?: string; member_label?: string; email?: string | null };
          } | null,
        ) => {
          const u = json?.data?.user ?? json?.user;
          if (u?.member_label || u?.name) {
            setGateUser({
              name: u.member_label || u.name || 'Suami',
              email:
                u.email ||
                (u.member_label?.toLowerCase() === 'istri'
                  ? 'salsabilahnur662@gmail.com'
                  : 'rayhandaputra10@gmail.com'),
            });
          }
        },
      )
      .catch(() => undefined);
  }, [bioLocked]);

  const requestNotificationAccess = async () => {
    if (typeof window === 'undefined' || typeof Notification === 'undefined') return;
    if (Notification.permission !== 'default') return;
    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted' && 'serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        await reg.showNotification('RayeeArc siap digunakan', {
          body: 'Notifikasi pengingat aplikasi aktif.',
          icon: '/pwa-192.png',
        });
      }
    } catch {
      // Abaikan jika browser menolak prompt notifikasi
    }
  };

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setInstallPrompt(null);
      void requestNotificationAccess();
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);

    // Jika dibuka pertama kali dalam mode standalone (sudah terinstall), minta izin notifikasi bila masih default
    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    if (isStandalone && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      void requestNotificationAccess();
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  if (location.pathname === '/glow/login') {
    return <Outlet />;
  }

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    setInstallPrompt(null);
    if (choice.outcome === 'accepted') {
      await requestNotificationAccess();
    }
  };

  const handleLogout = async () => {
    await moneyApi.logout();
    window.location.assign('/glow/login');
  };

  const path = location.pathname;
  const title = PAGE_TITLES[path] ?? 'RayeeArc';
  const isNotebook = path === '/glow/notebook';
  const isMoneyHome = path === '/glow/money' || path.startsWith('/glow/money/');

  const navItems = [
    { to: '/glow/money', label: 'Keuangan', icon: Wallet, active: path.startsWith('/glow/money') },
    { to: '/glow/notebook', label: 'Notebook', icon: BookOpen, active: isNotebook },
    { to: '/glow/tv-pair', label: 'Scan TV', icon: QrCode, active: path.startsWith('/glow/tv-pair') },
  ];

  const extraMenus = [
    { to: '/glow/work', label: 'Kerja & Tugas', icon: Briefcase },
    { to: '/glow', label: 'Hari Ini', icon: Sun },
    { to: '/glow/calendar', label: 'Kalender', icon: Calendar },
    { to: '/glow/user', label: 'Anggota Keluarga', icon: Users },
    { to: '/glow/brain', label: 'AI Brain', icon: Bot },
  ];

  return (
    <div
      className={
        isMoneyHome
          ? 'min-h-screen bg-[#FAF6F0] text-[#2B1E20]'
          : 'min-h-screen bg-[#f4f7f5] pb-28 text-[#111827]'
      }
      style={{
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif",
      }}
    >
      {/* Mobile-First Top App Bar (disembunyikan di /glow/money karena sudah punya green super-app header) */}
      {!isMoneyHome && (
        <header className="sticky top-0 z-30 border-b border-emerald-950/8 bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-[960px] items-center justify-between px-4">
            <button
              type="button"
              onClick={() => navigate('/glow/money')}
              className="flex items-center gap-2.5 text-left"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#065f46] text-xs font-bold text-white shadow-sm">
                R
              </div>
              <div>
                <div className="text-[14px] font-semibold leading-tight text-[#111827]">{title}</div>
                <div className="text-[10.5px] text-[#6b7280]">RayeeArc Keluarga</div>
              </div>
            </button>

            <div className="flex items-center gap-2">
              {installPrompt && (
                <button
                  type="button"
                  onClick={() => void handleInstall()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#065f46] px-3 py-1.5 text-[11.5px] font-semibold text-white shadow-sm"
                >
                  <Download className="h-3.5 w-3.5" />
                  Install App
                </button>
              )}

              <button
                type="button"
                onClick={() => navigate('/glow/tv-pair')}
                title="Scan QR Login TV"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-950/10 bg-white text-[#374151] hover:bg-emerald-50"
              >
                <QrCode className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => void handleLogout()}
                title="Keluar"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-950/10 bg-white text-[#374151] hover:bg-emerald-50"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className={isMoneyHome ? 'mx-auto max-w-[560px]' : 'mx-auto max-w-[960px] px-3 pt-4 sm:px-6'}>
        {isNotebook ? <GlowNotebookView /> : <Outlet />}
      </main>

      {/* Floating Pill Bottom Navigation (disembunyikan di /glow/money agar pakai 4-tab Catatu) */}
      {!isMoneyHome && (
        <nav
          aria-label="Navigasi utama"
          className="pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 px-3"
        >
        <div className="pointer-events-auto mx-auto grid max-w-[460px] grid-cols-4 gap-1 rounded-full border border-emerald-950/8 bg-white/95 p-1.5 shadow-[0_8px_30px_rgba(6,78,59,0.12)] backdrop-blur-md">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.to}
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  navigate(item.to);
                }}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-full py-2 text-[10.5px] font-semibold transition-colors ${
                  item.active
                    ? 'bg-[#d7f5e5] text-[#064e3b]'
                    : 'text-[#6b7280] hover:text-[#111827]'
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            className={`flex flex-col items-center justify-center gap-0.5 rounded-full py-2 text-[10.5px] font-semibold transition-colors ${
              moreOpen
                ? 'bg-[#d7f5e5] text-[#064e3b]'
                : 'text-[#6b7280] hover:text-[#111827]'
            }`}
          >
            <LayoutGrid className="h-4.5 w-4.5" />
            <span>Lainnya</span>
          </button>
        </div>
      </nav>
      )}

      {/* Biometric + 4-Digit PIN Lock Gate */}
      {bioLocked && (
        <CatatuLockGate
          userName={gateUser.name}
          userEmail={gateUser.email}
          onUnlocked={() => setBioLocked(false)}
          onSwitchAccount={async () => {
            await moneyApi.logout().catch(() => undefined);
            window.location.assign('/glow/login');
          }}
        />
      )}

      {/* Productive Menus & Settings Catalog Sheet */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 pb-20 sm:items-center sm:pb-3"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-[24px] border border-[#e6dfd5] bg-[#fcfbf9] p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[14px] font-semibold text-[#1c1917]">
                Pengaturan &amp; Katalog Fitur
              </span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="rounded-lg p-1 text-[#78716c] hover:bg-[#f4efe8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <GlowSettingsCatalog
              currentPath={location.pathname}
              biometricSupported={isBiometricSupported()}
              biometricEnabled={bioEnabled}
              biometricMessage={bioMsg}
              onToggleBiometric={async () => {
                if (bioEnabled) {
                  disableBiometricLock();
                  setBioEnabled(false);
                  setBioMsg('Kunci biometrik dimatikan.');
                } else {
                  const res = await enableBiometricLock('Pengguna Catatu');
                  if (res.ok) {
                    setBioEnabled(true);
                    setBioMsg('Kunci biometrik aktif di perangkat ini.');
                  } else {
                    setBioMsg(res.error ?? 'Gagal mengaktifkan.');
                  }
                }
              }}
              onNavigate={(route) => {
                setMoreOpen(false);
                navigate(route);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function MobilePwaShell({ initial }: { initial: GlowInitialPayload }) {
  return (
    <GlowProvider initial={initial}>
      <MobilePwaShellInner />
    </GlowProvider>
  );
}
