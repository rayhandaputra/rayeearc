import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  useRouteError,
} from 'react-router';
import type { LinksFunction } from 'react-router';
import { Settings } from 'lucide-react';
import { APP_VERSION } from '~/modules/settings/constant';
import { useEffect, type CSSProperties } from 'react';
import { activeTheme } from '~/builder/theme';
import './index.css';

export const links: LinksFunction = () => [
  { rel: 'icon', type: 'image/png', href: '/pwa-192.png' },
  { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
  { rel: 'manifest', href: '/manifest.webmanifest' },
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  {
    rel: 'preconnect',
    href: 'https://fonts.gstatic.com',
    crossOrigin: 'anonymous',
  },
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=Playball&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap',
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const themeVars = {
    '--radius-base': activeTheme.radius,
  } as CSSProperties;

  useEffect(() => {
    try {
      const t = localStorage.getItem('app-theme');
      if (t === 'light' || t === 'dark') {
        document.documentElement.dataset.theme = t;
      }
    } catch {
      /* ignore */
    }
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      if (import.meta.env.PROD) {
        window.addEventListener('load', () => {
          navigator.serviceWorker.register('/sw.js').catch(() => {
            /* Abaikan jika SW gagal register */
          });
        });
      } else {
        navigator.serviceWorker
          .getRegistrations()
          .then((regs) => {
            regs.forEach((reg) => {
              void reg.unregister();
            });
          })
          .catch(() => {
            /* ignore */
          });
      }
    }
  }, []);

  return (
    <html lang="id" style={themeVars}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#F4EFE8" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <Meta />
        <Links />
      </head>
      <body className="antialiased min-h-screen">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const location = useLocation();
  const isPublicInvitation = location.pathname.startsWith('/u/');

  return (
    <div className="min-h-screen">
      <Outlet />

      {/* Global Version Control & Settings Action */}
      {!isPublicInvitation && (
        <div className="fixed right-4 bottom-2 z-50 hidden md:flex items-center gap-1.5 rounded-full border border-[#dfd7cf]/90 bg-[#f7f4f1]/90 px-2.5 py-1 text-[11px] font-medium text-[#5c524e] shadow-[0_4px_14px_rgba(40,28,29,0.1)] backdrop-blur-md">
          <span className="tabular-nums">{APP_VERSION}</span>
          <span className="h-3 w-px bg-[#dfd7cf]" aria-hidden="true" />
          <Link
            to="/settings"
            title="System Settings"
            aria-label="System Settings"
            className="flex h-6 w-6 items-center justify-center rounded-full text-[#4a413e] transition-colors hover:bg-[#281c1d] hover:text-[#fffcfa]"
          >
            <Settings className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : 500;
  const message = isRouteErrorResponse(error)
    ? error.data || error.statusText
    : error instanceof Error
      ? error.message
      : 'Terjadi kesalahan pada server.';

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-card p-6 rounded-[var(--radius-base)] border border-hairline shadow-sm">
        <p className="text-sm font-semibold text-red-600">Error {status}</p>
        <h1 className="mt-1 text-xl font-bold text-slate-100">Halaman tidak dapat dimuat</h1>
        <p className="mt-2 text-sm text-slate-400">{String(message)}</p>
      </div>
    </main>
  );
}
