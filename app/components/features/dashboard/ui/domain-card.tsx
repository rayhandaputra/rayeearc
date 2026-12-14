import { useSearchParams } from 'react-router';
import { BiasCard } from './bias-card';
import { KantorCard } from './kantor-card';
import { decodeQuery } from '~/builder/query';
import type { BiasEntry, DomainItem, TaskItem } from '../types';

type DomainCardProps = {
  registry: DomainItem[];
  items: BiasEntry[];
  tasks: TaskItem[];
};

export function DomainCard({ registry, items, tasks }: DomainCardProps) {
  const [searchParams] = useSearchParams();
  const params = decodeQuery(searchParams.get('q'));
  const mode = params.mode === 'focus' ? 'focus' : 'overview';
  const domain = params.domain ?? null;

  if (mode === 'overview' || domain === 'Trading') {
    return <BiasCard items={items} />;
  }

  if (domain === 'Kantor') {
    return <KantorCard tasks={tasks} />;
  }

  const label = registry.find((item) => item.key === domain)?.label ?? domain;

  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-4 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <p className="text-[11px] font-medium text-slate-400">{label}</p>
      <p className="mt-3 text-xs leading-relaxed text-slate-500">Belum ada konten untuk domain ini.</p>
    </div>
  );
}
