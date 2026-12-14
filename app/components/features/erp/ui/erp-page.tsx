import type { ReactNode } from 'react';
import type { ErpInitialPayload } from '../types';
import { ErpProvider } from './erp-context';

export function ErpPageView({
  initial,
  header = [],
  body = [],
}: {
  initial: ErpInitialPayload;
  header?: ReactNode[];
  body?: ReactNode[];
}) {
  return (
    <ErpProvider initial={initial}>
      <div className="flex flex-col">
        <div className="border-b border-[var(--glow-border)] bg-[var(--glow-surface)]">{header}</div>
        <div className="space-y-3.5 px-6 py-4">{body}</div>
      </div>
    </ErpProvider>
  );
}
