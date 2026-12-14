import type { ReactNode } from 'react';

type CardProps = {
  title: string;
  span: 1 | 2 | 3;
  action?: ReactNode;
  children?: ReactNode;
};

const SPAN_CLASS: Record<1 | 2 | 3, string> = {
  1: 'col-span-1',
  2: 'md:col-span-2',
  3: 'md:col-span-3',
};

export function Card({ title, span, action, children }: CardProps) {
  return (
    <section
      className={`${SPAN_CLASS[span]} bg-card rounded-[var(--radius-base)] border border-hairline/80 shadow-xs overflow-hidden`}
    >
      <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-hairline">
        <h2 className="text-base font-semibold text-slate-100">{title}</h2>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}
