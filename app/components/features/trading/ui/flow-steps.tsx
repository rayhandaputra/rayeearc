import { Check } from 'lucide-react';
import type { FlowStep } from '../types';

type FlowStepsProps = {
  steps: FlowStep[];
};

const STATE_DOT: Record<FlowStep['state'], string> = {
  done: 'border-cyan-400/60 bg-cyan-500/20 text-cyan-300',
  active: 'border-cyan-400/60 bg-elevated text-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.4)]',
  todo: 'border-line/15 bg-neutral/[0.04] text-slate-500',
};

const STATE_LABEL: Record<FlowStep['state'], string> = {
  done: 'text-slate-200',
  active: 'text-cyan-200',
  todo: 'text-slate-500',
};

export function FlowSteps({ steps }: FlowStepsProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
      {steps.map((step, idx) => (
        <div
          key={step.label}
          className="flex items-start gap-2 rounded-xl border border-line/10 bg-neutral/[0.03] px-3 py-2.5 backdrop-blur-md"
        >
          <span
            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[9px] ${STATE_DOT[step.state]}`}
          >
            {step.state === 'done' ? <Check className="h-2.5 w-2.5" /> : idx + 1}
          </span>
          <div className="min-w-0">
            <p className={`truncate text-[11px] font-medium ${STATE_LABEL[step.state]}`}>
              {step.label}
            </p>
            <p className="truncate text-[9px] text-slate-500">{step.note}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
