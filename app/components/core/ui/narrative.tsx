import type { ReactNode } from 'react';

type NarrativeProps = {
  text: string;
  stamp?: string;
  heading?: string;
  footnote?: string;
  action?: ReactNode;
};

export function Narrative({ text, stamp, heading, footnote, action }: NarrativeProps) {
  return (
    <div className="max-w-md space-y-3 text-xs leading-relaxed text-slate-300/90">
      {stamp || action ? (
        <div className="flex items-center justify-between gap-3">
          {stamp ? (
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">{stamp}</p>
          ) : null}
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      {heading ? (
        <p className="text-3xl font-semibold tracking-tight text-slate-100">{heading}</p>
      ) : null}
      <p>{text}</p>
      {footnote ? <p className="text-[11px] text-slate-500">{footnote}</p> : null}
      <div className="h-px w-24 bg-gradient-to-r from-line/25 to-transparent" />
    </div>
  );
}
