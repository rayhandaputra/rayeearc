import { useSearchParams } from 'react-router';
import { decodeQuery } from '~/builder/query';
import type { BiasEntry } from '../types';

type BiasCardProps = {
  items: BiasEntry[];
};

export function BiasCard({ items }: BiasCardProps) {
  const [searchParams] = useSearchParams();
  const params = decodeQuery(searchParams.get('q'));
  const mode = params.mode === 'focus' ? 'focus' : 'overview';
  const domain = params.domain ?? null;
  const visible =
    mode === 'focus' && domain ? items.filter((item) => item.domain === domain) : items;

  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-4 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <div className="space-y-3">
        {visible.map((item) => (
          <div key={`${item.domain}-${item.subject}`} className="space-y-1">
            <p className="text-[11px] font-medium text-slate-400">{item.domain}</p>
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-sm font-semibold text-slate-100">BIAS {item.subject}</p>
              <span className="text-xs font-medium text-cyan-300">{item.status}</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-400">{item.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
