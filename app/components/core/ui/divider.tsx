export interface DividerProps {
  orientation?: 'vertical' | 'horizontal';
  className?: string;
}

export function Divider({
  orientation = 'vertical',
  className = '',
}: DividerProps) {
  const base =
    orientation === 'vertical'
      ? 'h-4 w-px bg-[var(--glow-border)]'
      : 'h-px w-full bg-[var(--glow-border)]';

  return <span className={`${base} ${className}`.trim()} aria-hidden="true" />;
}
