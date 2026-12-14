import { useState } from 'react';
import { FileText, MessageSquareText, Sparkles } from 'lucide-react';

type PromptBarProps = {
  title: string;
  prompts: string[];
};

export function PromptBar({ title, prompts }: PromptBarProps) {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
        <Sparkles className="h-4 w-4 text-cyan-400" />
        <span>{title}</span>
        {selected && (
          <span className="ml-2 rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[11px] text-cyan-300 border border-cyan-400/30">
            Active: {selected}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2.5">
        {prompts.map((prompt, idx) => {
          const isActive = selected === prompt;
          const Icon = idx === 0 ? FileText : MessageSquareText;
          return (
            <button
              key={prompt}
              type="button"
              onClick={() => setSelected(isActive ? null : prompt)}
              className={`flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-all ${
                isActive
                  ? 'border-cyan-400/60 bg-cyan-500/15 text-slate-100 shadow-[0_0_16px_rgba(34,211,238,0.2)]'
                  : 'border-line/15 bg-neutral/[0.04] text-slate-300 hover:border-line/30 hover:bg-neutral/[0.08] hover:text-slate-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5 text-slate-400" />
              <span>{prompt}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
