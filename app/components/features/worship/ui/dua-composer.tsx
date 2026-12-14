type DuaComposerProps = {
  title: string;
  aside: string;
  fields: { label: string; placeholder: string; rows?: number }[];
  checks: string[];
  actionLabel: string;
  footnote: string;
};

export function DuaComposer({ title, aside, fields, checks, actionLabel, footnote }: DuaComposerProps) {
  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-4 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium text-slate-400">{title}</p>
        <span className="truncate text-[10px] text-slate-500">{aside}</span>
      </div>

      <div className="mt-3 space-y-2.5">
        {fields.map((field) => (
          <label key={field.label} className="block">
            <span className="text-[10px] font-medium text-slate-400">{field.label}</span>
            {field.rows ? (
              <textarea
                rows={field.rows}
                placeholder={field.placeholder}
                className="mt-1 w-full resize-none rounded-lg border border-line/15 bg-well/35 px-3 py-2 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
              />
            ) : (
              <input
                type="text"
                placeholder={field.placeholder}
                className="mt-1 w-full rounded-lg border border-line/15 bg-well/35 px-2.5 py-1.5 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
              />
            )}
          </label>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
        {checks.map((check) => (
          <label key={check} className="flex items-center gap-1.5 text-[11px] text-slate-300">
            <span className="block h-3 w-3 rounded-[3px] border border-line/25" />
            {check}
          </label>
        ))}
      </div>

      <button
        type="button"
        className="mt-3 w-full rounded-lg border border-cyan-400/50 bg-cyan-500/20 py-2 text-xs font-medium text-cyan-100 transition-colors hover:bg-cyan-500/30"
      >
        {actionLabel}
      </button>

      <p className="mt-2 text-center text-[9px] text-slate-500">{footnote}</p>
    </div>
  );
}
