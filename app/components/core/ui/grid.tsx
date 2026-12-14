import type { ReactNode } from 'react';

type GridProps = {
  cols: 1 | 2 | 3;
  children?: ReactNode;
};

const COLS_CLASS: Record<1 | 2 | 3, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-3',
};

export function Grid({ cols, children }: GridProps) {
  return <div className={`grid gap-6 ${COLS_CLASS[cols]}`}>{children}</div>;
}
