import { useState } from 'react';
import { LayoutGrid, Target } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { decodeQuery, encodeQuery } from '~/builder/query';

type BiasModeSwitchProps = {
  domains: string[];
};

export function BiasModeSwitch({ domains }: BiasModeSwitchProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [submenuOpen, setSubmenuOpen] = useState(false);

  const params = decodeQuery(searchParams.get('q'));
  const mode = params.mode === 'focus' ? 'focus' : 'overview';
  const activeDomain = params.domain ?? null;

  const writeParams = (patch: Record<string, string | null>) => {
    const merged = { ...params };
    for (const [key, value] of Object.entries(patch)) {
      if (value === null) delete merged[key];
      else merged[key] = value;
    }
    const next = new URLSearchParams(searchParams);
    if (Object.keys(merged).length > 0) next.set('q', encodeQuery(merged));
    else next.delete('q');
    setSearchParams(next, { preventScrollReset: true });
  };

  const buttonClass = (active: boolean) =>
    active
      ? 'flex h-7 w-7 items-center justify-center rounded-lg border border-cyan-400/60 bg-cyan-500/15 text-cyan-300'
      : 'flex h-7 w-7 items-center justify-center rounded-lg border border-line/15 text-slate-400 transition-colors hover:border-line/30 hover:text-slate-100';

  return (
    <div className="relative flex items-center gap-1.5">
      <button
        type="button"
        aria-label="Mode overview"
        aria-pressed={mode === 'overview'}
        onClick={() => {
          writeParams({ mode: null, domain: null });
          setSubmenuOpen(false);
        }}
        className={buttonClass(mode === 'overview')}
      >
        <LayoutGrid className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        aria-label="Mode focus"
        aria-pressed={mode === 'focus'}
        onClick={() => {
          writeParams({ mode: 'focus' });
          setSubmenuOpen((v) => !v);
        }}
        className={buttonClass(mode === 'focus')}
      >
        <Target className="h-3.5 w-3.5" />
      </button>

      {submenuOpen ? (
        <div className="absolute right-0 top-9 z-10 w-40 rounded-lg border border-line/15 bg-elevated/95 p-1 shadow-xl backdrop-blur">
          {domains.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                writeParams({ mode: 'focus', domain: d });
                setSubmenuOpen(false);
              }}
              className={
                d === activeDomain
                  ? 'block w-full rounded-md bg-cyan-500/15 px-2.5 py-1.5 text-left text-[11px] text-cyan-300'
                  : 'block w-full rounded-md px-2.5 py-1.5 text-left text-[11px] text-slate-300 transition-colors hover:bg-neutral/5 hover:text-slate-100'
              }
            >
              {d}
            </button>
          ))}
          <span className="block cursor-not-allowed rounded-md px-2.5 py-1.5 text-[11px] text-slate-600">
            Menu lainnya
          </span>
        </div>
      ) : null}
    </div>
  );
}
