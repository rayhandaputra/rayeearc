export interface AvatarProps {
  name: string;
  subtitle?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function Avatar({
  name,
  subtitle,
  size = 'sm',
  className = '',
}: AvatarProps) {
  const dim = size === 'sm' ? 'h-7 w-7 text-[11px]' : 'h-9 w-9 text-xs';

  return (
    <div className={`flex items-center gap-2 ${className}`.trim()}>
      <span
        className={`flex shrink-0 items-center justify-center rounded-full bg-[#e14d43] font-bold text-white ${dim}`}
      >
        {name.charAt(0).toUpperCase()}
      </span>
      {(name || subtitle) && (
        <div className="hidden text-left leading-tight sm:block">
          <p className="text-[11.5px] font-semibold text-[var(--glow-text)]">
            {name}
          </p>
          {subtitle && (
            <p className="text-[10px] text-[var(--glow-text-muted)]">
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
