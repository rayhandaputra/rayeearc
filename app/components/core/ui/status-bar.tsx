type StatusBarProps = {
  status: string;
};

const STATUS_CLASS: Record<string, string> = {
  draft: 'bg-amber-500/15 text-amber-500',
  active: 'bg-emerald-500/15 text-emerald-500',
  archived: 'bg-neutral/10 text-muted',
};

export function StatusBar({ status }: StatusBarProps) {
  const cls = STATUS_CLASS[status.toLowerCase()] ?? 'bg-blue-500/15 text-blue-500';

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium capitalize ${cls}`}
    >
      {status}
    </span>
  );
}
