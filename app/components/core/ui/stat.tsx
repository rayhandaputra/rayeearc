type StatProps = {
  label: string;
  value: string | number;
};

export function Stat({ label, value }: StatProps) {
  return (
    <div className="space-y-1">
      <p className="text-sm font-medium text-muted">{label}</p>
      <p className="text-3xl font-bold tracking-tight text-slate-100">{value}</p>
    </div>
  );
}
