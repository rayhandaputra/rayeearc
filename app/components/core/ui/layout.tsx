import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import type { Crumb } from '~/builder/types';
import { SideNav } from './side-nav';

type LayoutProps = {
  title: string;
  breadcrumb: Crumb[];
  children?: ReactNode;
};

export function Layout({ title, breadcrumb, children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-surface text-foreground">
      <SideNav />
      <div className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <header className="space-y-2">
            {breadcrumb.length > 0 && (
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted">
                <Link to="/" className="hover:text-slate-100 transition-colors">
                  Beranda
                </Link>
                {breadcrumb.map((crumb) => (
                  <span key={crumb.to} className="flex items-center gap-1.5">
                    <ChevronRight className="h-3.5 w-3.5 text-subtle" />
                    <Link to={crumb.to} className="hover:text-slate-100 transition-colors">
                      {crumb.label}
                    </Link>
                  </span>
                ))}
              </nav>
            )}
            <h1 className="text-2xl font-bold tracking-tight text-slate-100">{title}</h1>
          </header>
          <main className="space-y-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
