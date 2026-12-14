import type { LandingConfig, LandingFooterLink } from '../types';

interface LandingFooterProps {
  config: LandingConfig;
  footerLinks: LandingFooterLink[];
}

export function LandingFooter({ config, footerLinks }: LandingFooterProps) {
  return (
    <footer
      id="kontak"
      className="bg-[var(--landing-navy)] py-7 text-[var(--landing-on-navy)]"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
        <a href="#beranda" className="text-base font-extrabold tracking-wider">
          {config.siteName}
        </a>

        <p className="text-center text-xs text-[var(--landing-on-navy)]/70">
          {config.copyright}
        </p>

        <nav className="flex items-center gap-6" aria-label="Footer">
          {footerLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-xs font-medium text-[var(--landing-on-navy)]/80 hover:text-[var(--landing-on-navy)] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
