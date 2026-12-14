import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { decodeQuery } from '~/builder/query';

type OverviewToolsProps = {
  children?: ReactNode;
};

export function OverviewTools({ children }: OverviewToolsProps) {
  const [searchParams] = useSearchParams();
  const params = decodeQuery(searchParams.get('q'));

  if (params.mode === 'focus') return null;

  return <div className="space-y-5">{children}</div>;
}
