import type { ReactNode } from 'react';

export type BadgeVariant = 'default' | 'outline' | 'success' | 'danger';

export interface BadgeProps {
  variant?: BadgeVariant;
  dot?: boolean;
  dotColor?: string;
  className?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default:
    'border border-[var(--glow-border)] bg-[var(--glow-hover)] text-[var(--glow-text-secondary)]',
  outline:
    'border border-[var(--glow-border)] bg-[var(--glow-well)] text-[var(--glow-text-secondary)]',
  success: 'border border-[#bfe6cb] bg-[#dcfce7] text-[#15803d]',
  danger: 'border border-[#fecaca] bg-[#fee2e2] text-[#b91c1c]',
};

export function Badge({
  variant = 'outline',
  dot = false,
  dotColor,
  className = '',
  children,
}: BadgeProps) {
  const defaultDot =
    variant === 'success'
      ? 'bg-[#16a34a]'
      : variant === 'danger'
        ? 'bg-[#dc2626]'
        : 'bg-[#22c55e]';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${dotColor ? '' : defaultDot}`}
          style={dotColor ? { backgroundColor: dotColor } : undefined}
        />
      )}
      {children}
    </span>
  );
}
