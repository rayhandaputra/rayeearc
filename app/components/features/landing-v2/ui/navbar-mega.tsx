import { useEffect, useState } from "react";
import type { MegaMenuCategory } from "../types";

type NavbarMegaProps = {
  categories: MegaMenuCategory[];
  navLinks: { label: string; href: string }[];
};

export function NavbarMega({ categories, navLinks }: NavbarMegaProps) {
  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      onMouseLeave={() => setMegaOpen(false)}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled || megaOpen
          ? "bg-[var(--pal-navbar-blur)] backdrop-blur-md border-b border-[var(--pal-border)] shadow-sm"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
        {/* Brand Wordmark */}
        <a href="#" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-xl bg-[var(--pal-brand)] flex items-center justify-center text-white font-black text-lg tracking-tighter relative overflow-hidden">
            K
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[var(--pal-accent)] rounded-tl-md" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-xl tracking-tight text-[var(--pal-brand)] leading-none">
              KINAU
            </span>
            <span className="text-[10px] font-semibold tracking-wider text-[var(--pal-muted)] uppercase mt-0.5">
              Digital Kreatif
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          <button
            type="button"
            onMouseEnter={() => setMegaOpen(true)}
            onClick={() => setMegaOpen((prev) => !prev)}
            className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-1.5 transition-colors ${
              megaOpen
                ? "bg-[var(--pal-surface)] text-[var(--pal-brand)]"
                : "text-[var(--pal-ink)] hover:bg-[var(--pal-surface)]"
            }`}
          >
            Produk & Layanan
            <svg
              className={`w-4 h-4 transition-transform duration-200 ${megaOpen ? "rotate-180" : ""}`}
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                clipRule="evenodd"
              />
            </svg>
          </button>

          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onMouseEnter={() => setMegaOpen(false)}
              className="px-4 py-2 rounded-full text-sm font-medium text-[var(--pal-ink)] hover:bg-[var(--pal-surface)] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Action Buttons */}
        <div className="hidden sm:flex items-center gap-3">
          <a
            href="/login"
            className="px-4 py-2.5 rounded-full text-sm font-semibold text-[var(--pal-ink)] border border-[var(--pal-border)] bg-[var(--pal-surface-elevated)] hover:bg-[var(--pal-surface)] transition-colors"
          >
            Masuk Portal
          </a>
          <a
            href="#cara-pesan"
            className="px-5 py-2.5 rounded-full text-sm font-semibold bg-[var(--pal-ink)] text-[var(--pal-on-dark)] hover:opacity-90 transition-opacity shadow-sm"
          >
            Buat Campaign
          </a>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden p-2.5 rounded-xl border border-[var(--pal-border)] bg-[var(--pal-surface-elevated)] text-[var(--pal-ink)]"
          aria-label="Toggle Menu"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Full-Width Mega Menu Modal */}
      {megaOpen && (
        <div className="hidden lg:block w-full bg-[var(--pal-surface-elevated)] border-t border-b border-[var(--pal-border)] shadow-xl">
          <div className="max-w-7xl mx-auto px-8 py-8 grid grid-cols-3 gap-8">
            {categories.map((cat) => (
              <div key={cat.title} className="space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--pal-border)] pb-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--pal-brand)]">
                    {cat.title}
                  </span>
                  {cat.badge && (
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--pal-accent)] text-[var(--pal-ink)]">
                      {cat.badge}
                    </span>
                  )}
                </div>
                <ul className="space-y-3">
                  {cat.items.map((item) => (
                    <li key={item.name}>
                      <a
                        href={item.href}
                        onClick={() => setMegaOpen(false)}
                        className="block p-3 rounded-2xl hover:bg-[var(--pal-surface)] transition-colors group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-[var(--pal-ink)] group-hover:text-[var(--pal-brand)]">
                            {item.name}
                          </span>
                          {item.tag && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[var(--pal-brand-soft)] text-[var(--pal-brand)]">
                              {item.tag}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[var(--pal-muted)] mt-1 leading-relaxed">
                          {item.desc}
                        </p>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[var(--pal-surface-elevated)] border-b border-[var(--pal-border)] px-6 py-5 space-y-4">
          {categories.map((cat) => (
            <div key={cat.title} className="space-y-2">
              <p className="text-xs font-bold uppercase text-[var(--pal-brand)]">{cat.title}</p>
              <div className="grid grid-cols-1 gap-1.5">
                {cat.items.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="text-sm font-medium text-[var(--pal-ink)] py-1"
                  >
                    {item.name}
                  </a>
                ))}
              </div>
            </div>
          ))}
          <div className="pt-3 border-t border-[var(--pal-border)] flex gap-3">
            <a
              href="/login"
              className="flex-1 text-center py-2.5 rounded-full text-sm font-semibold border border-[var(--pal-border)]"
            >
              Masuk Portal
            </a>
            <a
              href="#cara-pesan"
              className="flex-1 text-center py-2.5 rounded-full text-sm font-semibold bg-[var(--pal-ink)] text-[var(--pal-on-dark)]"
            >
              Buat Campaign
            </a>
          </div>
        </div>
      )}
    </header>
  );
}