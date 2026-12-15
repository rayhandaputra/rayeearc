import type { ReactNode } from 'react';

export function AuthPageView({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-screen w-full grid-cols-1 items-stretch bg-[var(--kn-bg)] p-0 font-[family-name:'Plus_Jakarta_Sans',sans-serif] lg:grid-cols-[1.06fr_1fr] lg:gap-4 lg:p-4">
      {children}
    </main>
  );
}
