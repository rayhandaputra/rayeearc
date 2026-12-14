type RiskCalculatorProps = {
  title: string;
  fields: { label: string; placeholder: string }[];
  resultLabel: string;
  resultValue: string;
  footnote: string;
};

export function RiskCalculator({ title, fields, resultLabel, resultValue, footnote }: RiskCalculatorProps) {
  return (
    <div className="rounded-xl border border-line/15 bg-neutral/[0.04] p-3.5 shadow-[0_8px_30px_var(--pal-shadow)] backdrop-blur-md">
      <p className="text-xs font-medium text-slate-200">{title}</p>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {fields.map((field) => (
          <label key={field.label} className="block">
            <span className="text-[10px] font-medium text-slate-400">{field.label}</span>
            <input
              type="text"
              placeholder={field.placeholder}
              className="mt-1 w-full rounded-lg border border-line/15 bg-well/35 px-2.5 py-1.5 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
            />
          </label>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-2">
        <span className="text-[11px] font-medium text-slate-200">{resultLabel}</span>
        <span className="font-mono text-xs tabular-nums text-cyan-200">{resultValue}</span>
      </div>

      <p className="mt-2 text-center text-[9px] text-slate-500">{footnote}</p>
    </div>
  );
}
