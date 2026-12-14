import { useState } from 'react';
import { RotateCcw } from 'lucide-react';

type TasbihCounterProps = {
  title: string;
  preset: string;
  targetNote: string;
  chips: string[];
};

export function TasbihCounter({ title, preset, targetNote, chips }: TasbihCounterProps) {
  const [count, setCount] = useState(0);
  const [activeChip, setActiveChip] = useState(0);

  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-3.5 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <div className="flex items-center justify-between gap-2 border-b border-line/10 pb-2">
        <span className="text-xs font-medium text-slate-200">{title}</span>
        <button
          type="button"
          className="flex items-center gap-1 rounded-full border border-line/15 px-2 py-0.5 text-[10px] text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
        >
          {preset}
          <span className="text-slate-500">▾</span>
        </button>
      </div>

      <div className="mt-3 flex flex-col items-center">
        <p className="font-mono text-4xl font-semibold tabular-nums tracking-tight text-slate-100">
          {String(count).padStart(3, '0')}
        </p>
        <p className="mt-1 text-[10px] text-slate-500">{targetNote}</p>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setCount((v) => v + 1)}
          className="flex-1 rounded-lg border border-cyan-400/50 bg-cyan-500/20 py-2 text-xs font-semibold text-cyan-100 transition-colors hover:bg-cyan-500/30"
        >
          +1
        </button>
        <button
          type="button"
          onClick={() => setCount(0)}
          className="flex items-center gap-1.5 rounded-lg border border-line/15 px-3 py-2 text-xs text-slate-300 transition-colors hover:border-line/30 hover:text-slate-100"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {chips.map((chip, idx) => (
          <button
            key={chip}
            type="button"
            onClick={() => setActiveChip(idx)}
            className={
              idx === activeChip
                ? 'rounded-full border border-cyan-400/50 bg-cyan-500/15 px-2.5 py-1 text-[10px] text-cyan-200'
                : 'rounded-full border border-line/15 px-2.5 py-1 text-[10px] text-slate-400 transition-colors hover:border-line/30 hover:text-slate-200'
            }
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}
