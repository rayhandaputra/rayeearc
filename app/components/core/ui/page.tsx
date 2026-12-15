import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import type { Crumb } from '~/builder/types';

type PageProps = {
  title: string;
  subtitle?: string;
  breadcrumb?: Crumb[];
  headerContent?: ReactNode[];
  children?: ReactNode;
};

export function Page({
  title,
  subtitle,
  breadcrumb = [],
  headerContent = [],
  children,
}: PageProps) {
  return (
    <div className="min-h-screen bg-surface text-foreground">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <header className="space-y-3 border-b border-hairline pb-5">
          {breadcrumb.length > 0 && (
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted">
              <Link to="/" className="transition-colors hover:text-foreground">
                Beranda
              </Link>
              {breadcrumb.map((crumb) => (
                <span key={crumb.to} className="flex items-center gap-1.5">
                  <ChevronRight className="h-3.5 w-3.5 text-subtle" />
                  <Link to={crumb.to} className="transition-colors hover:text-foreground">
                    {crumb.label}
                  </Link>
                </span>
              ))}
            </nav>
          )}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
              {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
            </div>
            {headerContent.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">{headerContent}</div>
            )}
          </div>
        </header>
        <main className="space-y-6">{children}</main>
      </div>
    </div>
  );
}
