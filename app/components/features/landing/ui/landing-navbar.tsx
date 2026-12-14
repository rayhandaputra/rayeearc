import { useState } from 'react';
import { LayoutGrid, Menu, Search, X } from 'lucide-react';
import type { LandingConfig, LandingNavItem } from '../types';

interface LandingNavbarProps {
  config: LandingConfig;
  navItems: LandingNavItem[];
}

export function LandingNavbar({ config, navItems }: LandingNavbarProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--landing-border)] bg-[var(--landing-bg)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left Brand Wordmark */}
        <a href="#beranda" className="flex items-center gap-2 shrink-0">
          <span className="text-xl font-black tracking-tight text-[var(--landing-blue)]">
            {config.siteName}
          </span>
        </a>

        {/* Right Nav + Actions */}
        <div className="flex items-center gap-5 lg:gap-6">
          <nav className="hidden md:flex items-center gap-5 lg:gap-6" aria-label="Navigasi Utama">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className={`text-xs transition-colors ${
                  item.active
                    ? 'font-bold text-[var(--landing-text)]'
                    : 'font-medium text-[var(--landing-text-muted)] hover:text-[var(--landing-text)]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            {searchOpen ? (
              <div className="hidden sm:flex items-center gap-1.5 rounded-lg border border-[var(--landing-border)] bg-[var(--landing-surface-tint)] px-2.5 py-1">
                <Search className="h-3.5 w-3.5 text-[var(--landing-text-muted)]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari produk..."
                  className="w-28 bg-transparent text-xs text-[var(--landing-text)] placeholder:text-[var(--landing-text-subtle)] focus:outline-none"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="text-[var(--landing-text-muted)] hover:text-[var(--landing-text)]"
                  aria-label="Tutup pencarian"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--landing-text-muted)] hover:bg-[var(--landing-surface-soft)] hover:text-[var(--landing-text)] transition-colors"
                aria-label="Cari produk"
              >
                <Search className="h-4 w-4" />
              </button>
            )}

            <a
              href={config.loginHref}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--landing-border)] bg-[var(--landing-surface-tint)] px-3.5 py-1.5 text-xs font-semibold text-[var(--landing-text)] shadow-2xs hover:bg-[var(--landing-surface-soft)] transition-colors"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-[var(--landing-text-muted)]" />
              <span>{config.loginText}</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--landing-text)] md:hidden hover:bg-[var(--landing-surface-soft)]"
              aria-label="Buka menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--landing-border)] bg-[var(--landing-bg)] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-2 text-xs ${
                  item.active
                    ? 'bg-[var(--landing-blue-soft)] font-bold text-[var(--landing-blue)]'
                    : 'font-medium text-[var(--landing-text-muted)] hover:bg-[var(--landing-surface-soft)]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
