import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import {
  BookOpen,
  Bot,
  Briefcase,
  Calendar,
  Download,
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
import { moneyApi } from '~/modules/glow/api';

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
      className="min-h-screen bg-[#f4efe8] pb-24 text-[#1c1917]"
      style={{
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif",
      }}
    >
      {/* Mobile-First Top App Bar */}
      <header className="sticky top-0 z-30 border-b border-[#e6dfd5] bg-[#fcfbf9]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[960px] items-center justify-between px-4">
          <button
            type="button"
            onClick={() => navigate('/glow/money')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#9a3412] text-xs font-bold text-white shadow-sm">
              R
            </div>
            <div>
              <div className="text-[14px] font-semibold leading-tight text-[#1c1917]">{title}</div>
              <div className="text-[10.5px] text-[#78716c]">RayeeArc Keluarga</div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            {installPrompt && (
              <button
                type="button"
                onClick={() => void handleInstall()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#9a3412] px-3 py-1.5 text-[11.5px] font-semibold text-white shadow-sm"
              >
                <Download className="h-3.5 w-3.5" />
                Install App
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate('/glow/tv-pair')}
              title="Scan QR Login TV"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e6dfd5] bg-white text-[#57534e] hover:bg-[#f7f3ed]"
            >
              <QrCode className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              title="Keluar"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#e6dfd5] bg-white text-[#57534e] hover:bg-[#f7f3ed]"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[960px] px-3 pt-4 sm:px-6">
        {isNotebook ? <GlowNotebookView /> : <Outlet />}
      </main>

      {/* Mobile-First Bottom Navigation */}
      <nav
        aria-label="Navigasi utama"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e6dfd5] bg-[#fcfbf9]/95 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur-md"
      >
        <div className="mx-auto grid max-w-[520px] grid-cols-4 gap-1">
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
                className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-medium transition-colors ${
                  item.active
                    ? 'bg-[#9a3412]/10 font-semibold text-[#9a3412]'
                    : 'text-[#78716c] hover:text-[#1c1917]'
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
            className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-medium transition-colors ${
              moreOpen
                ? 'bg-[#9a3412]/10 font-semibold text-[#9a3412]'
                : 'text-[#78716c] hover:text-[#1c1917]'
            }`}
          >
            <LayoutGrid className="h-4.5 w-4.5" />
            <span>Lainnya</span>
          </button>
        </div>
      </nav>

      {/* Productive Menus Sheet */}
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
              <span className="text-[14px] font-semibold text-[#1c1917]">Menu Produktif</span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="rounded-lg p-1 text-[#78716c] hover:bg-[#f4efe8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {extraMenus.map((m) => {
                const Icon = m.icon;
                const active = path === m.to;
                return (
                  <button
                    key={m.to}
                    type="button"
                    onClick={() => {
                      setMoreOpen(false);
                      navigate(m.to);
                    }}
                    className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-left text-[12.5px] font-medium transition-colors ${
                      active
                        ? 'border-[#9a3412] bg-[#9a3412]/10 text-[#9a3412]'
                        : 'border-[#e6dfd5] bg-white text-[#1c1917] hover:bg-[#f7f3ed]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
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
