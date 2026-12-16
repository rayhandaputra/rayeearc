import { useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowLeft,
  Check,
  Globe,
  Heart,
  Home,
  Layers,
  LayoutDashboard,
  Monitor,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';

export function SettingsPanelView({ version }: { version: string }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof document === 'undefined') return 'light';
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  });

  const applyTheme = (next: 'light' | 'dark') => {
    setTheme(next);
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem('app-theme', next);
      } catch {
        /* ignore */
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#e7e1da] px-4 py-8 text-[#2b1e20] sm:px-6">
      <div className="mx-auto max-w-[820px] space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/glow"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dfd7cf] bg-[#f7f4f1] text-[#4a413e] transition-colors hover:bg-[#efeae4]"
              aria-label="Back"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-[#2b1e20]">
                System Settings
              </h1>
              <p className="text-xs text-[#8b817c]">
                Pusat pengaturan tampilan, bahasa, dan versi sistem
              </p>
            </div>
          </div>

          <span className="rounded-full border border-[#dfd7cf] bg-[#f7f4f1] px-3 py-1 text-xs font-medium text-[#6c625f]">
            {version}
          </span>
        </div>

        {/* UI Mode */}
        <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-6 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#2b1e20]">
            <Monitor className="h-4 w-4 text-[#6c625f]" />
            <span>UI Experience</span>
          </div>
          <p className="mt-1 text-xs text-[#8b817c]">
            Pilih antarmuka utama yang ingin digunakan.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Link
              to="/glow"
              className="flex items-center justify-between rounded-2xl border border-[#281c1d] bg-[#281c1d] p-4 text-[#fffcfa] transition-transform hover:scale-[1.01]"
            >
              <div>
                <p className="text-sm font-semibold">Glow UI</p>
                <p className="text-xs text-[#cfc3b8]">Default personal assistant</p>
              </div>
              <Check className="h-4 w-4" />
            </Link>

            <Link
              to="/erp"
              className="flex items-center justify-between rounded-2xl border border-[#e3dcd5] bg-[#faf8f5] p-4 text-[#2b1e20] transition-colors hover:bg-[#efeae4]"
            >
              <div>
                <p className="text-sm font-semibold">ERP Workspace</p>
                <p className="text-xs text-[#8b817c]">Business &amp; member ERP</p>
              </div>
            </Link>

            <Link
              to="/classic"
              className="flex items-center justify-between rounded-2xl border border-[#e3dcd5] bg-[#faf8f5] p-4 text-[#2b1e20] transition-colors hover:bg-[#efeae4]"
            >
              <div>
                <p className="text-sm font-semibold">Classic HUD</p>
                <p className="text-xs text-[#8b817c]">Legacy dashboard (terasing)</p>
              </div>
            </Link>

            <Link
              to="/landing"
              className="flex items-center justify-between rounded-2xl border border-[#e3dcd5] bg-[#faf8f5] p-4 text-[#2b1e20] transition-colors hover:bg-[#efeae4]"
            >
              <div>
                <p className="text-sm font-semibold">Landing Page</p>
                <p className="text-xs text-[#8b817c]">Public marketing page</p>
              </div>
              <Home className="h-4 w-4 text-[#f59e0b]" />
            </Link>

            <Link
              to="/landing-v2"
              className="flex items-center justify-between rounded-2xl border border-[#e3dcd5] bg-[#faf8f5] p-4 text-[#2b1e20] transition-colors hover:bg-[#efeae4]"
            >
              <div>
                <p className="text-sm font-semibold">Landing Page V2</p>
                <p className="text-xs text-[#8b817c]">New marketing experience</p>
              </div>
              <Sparkles className="h-4 w-4 text-[#1A66D6]" />
            </Link>

            <Link
              to="/invitations"
              className="flex items-center justify-between rounded-2xl border border-[var(--glow-border-subtle)] bg-[var(--glow-well)] p-4 text-[var(--glow-text)] transition-colors hover:bg-[var(--glow-hover)]"
            >
              <div>
                <p className="text-sm font-semibold">Invitations</p>
                <p className="text-xs text-[var(--glow-text-muted)]">Platform undangan digital</p>
              </div>
              <Heart className="h-4 w-4 text-[var(--inv-accent)]" />
            </Link>

            <Link
              to="/invitations/dashboard"
              className="flex items-center justify-between rounded-2xl border border-[var(--glow-border-subtle)] bg-[var(--glow-well)] p-4 text-[var(--glow-text)] transition-colors hover:bg-[var(--glow-hover)]"
            >
              <div>
                <p className="text-sm font-semibold">Invitation Dashboard</p>
                <p className="text-xs text-[var(--glow-text-muted)]">Kelola &amp; edit undangan</p>
              </div>
              <LayoutDashboard className="h-4 w-4 text-[var(--inv-accent)]" />
            </Link>

            <Link
              to="/templates"
              className="flex items-center justify-between rounded-2xl border border-[var(--glow-border-subtle)] bg-[var(--glow-well)] p-4 text-[var(--glow-text)] transition-colors hover:bg-[var(--glow-hover)]"
            >
              <div>
                <p className="text-sm font-semibold">Template Catalog</p>
                <p className="text-xs text-[var(--glow-text-muted)]">Floral Classic &amp; Minimal</p>
              </div>
              <Layers className="h-4 w-4 text-[var(--inv-accent)]" />
            </Link>

            <Link
              to="/u/anisa-fajar?to=Tamu%20VIP"
              className="flex items-center justify-between rounded-2xl border border-[var(--glow-border-subtle)] bg-[var(--glow-well)] p-4 text-[var(--glow-text)] transition-colors hover:bg-[var(--glow-hover)]"
            >
              <div>
                <p className="text-sm font-semibold">Demo Undangan</p>
                <p className="text-xs text-[var(--glow-text-muted)]">/u/anisa-fajar</p>
              </div>
              <Heart className="h-4 w-4 text-[var(--inv-accent)]" />
            </Link>
          </div>
        </section>

        {/* Theme */}
        <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-6 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#2b1e20]">
            <Sun className="h-4 w-4 text-[#6c625f]" />
            <span>Appearance</span>
          </div>
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => applyTheme('light')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition-colors ${
                theme === 'light'
                  ? 'bg-[#281c1d] text-[#fffcfa]'
                  : 'border border-[#e3dcd5] bg-[#faf8f5] text-[#4a413e]'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => applyTheme('dark')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition-colors ${
                theme === 'dark'
                  ? 'bg-[#281c1d] text-[#fffcfa]'
                  : 'border border-[#e3dcd5] bg-[#faf8f5] text-[#4a413e]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              <span>Dark</span>
            </button>
          </div>
        </section>

        {/* System Info */}
        <section className="rounded-[24px] border border-[#e5ded6] bg-[#f7f4f1] p-6 shadow-[0_2px_10px_rgba(40,28,29,0.03)]">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#2b1e20]">
            <Globe className="h-4 w-4 text-[#6c625f]" />
            <span>System Information</span>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-[#faf8f5] p-3">
              <dt className="text-[#8b817c]">Application</dt>
              <dd className="mt-0.5 font-semibold text-[#2b1e20]">Rayeearc</dd>
            </div>
            <div className="rounded-xl bg-[#faf8f5] p-3">
              <dt className="text-[#8b817c]">Version</dt>
              <dd className="mt-0.5 font-semibold text-[#2b1e20]">{version}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
