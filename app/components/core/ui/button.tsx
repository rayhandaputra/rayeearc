import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'outline' | 'nav' | 'pill' | 'icon';
export type ButtonSize = 'sm' | 'md';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  active?: boolean;
  children?: ReactNode;
}

const BASE =
  'inline-flex items-center justify-center gap-1.5 font-medium transition-colors disabled:pointer-events-none disabled:opacity-50';

function resolveVariantClass(variant: ButtonVariant, active: boolean): string {
  switch (variant) {
    case 'primary':
      return 'rounded-xl bg-[var(--glow-ink)] text-[var(--glow-on-ink)] shadow-sm hover:opacity-90';
    case 'outline':
      return 'rounded-xl border border-[var(--glow-border)] bg-[var(--glow-well)] text-[var(--glow-text-secondary)] hover:bg-[var(--glow-hover)]';
    case 'nav':
      return active
        ? 'w-full justify-start rounded-lg bg-[var(--glow-hover)] font-semibold text-[var(--glow-ink)]'
        : 'w-full justify-start rounded-lg text-[var(--glow-text-secondary)] hover:bg-[var(--glow-hover)]/60 hover:text-[var(--glow-text)]';
    case 'pill':
      return active
        ? 'rounded-full bg-[var(--glow-ink)] text-[var(--glow-on-ink)]'
        : 'rounded-full border border-[var(--glow-border)] bg-[var(--glow-well)] text-[var(--glow-text-secondary)] hover:bg-[var(--glow-hover)]';
    case 'icon':
      return active
        ? 'rounded-lg bg-[var(--glow-ink)] text-[var(--glow-on-ink)]'
        : 'rounded-lg text-[var(--glow-text-muted)] hover:bg-[var(--glow-hover)] hover:text-[var(--glow-text)]';
  }
}

function resolveSizeClass(variant: ButtonVariant, size: ButtonSize): string {
  if (variant === 'icon') return size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  if (variant === 'nav') return 'px-2.5 py-1.5 text-[12px] text-left';
  if (variant === 'pill') return 'px-3 py-1 text-[11.5px]';
  return size === 'sm' ? 'px-2.5 py-1.5 text-[11.5px]' : 'px-3 py-1.5 text-[12px]';
}

export function Button({
  type = 'button',
  variant = 'outline',
  size = 'sm',
  active = false,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${BASE} ${resolveVariantClass(variant, active)} ${resolveSizeClass(variant, size)} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
}
