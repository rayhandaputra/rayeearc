import type { InputHTMLAttributes } from 'react';
import { Search } from 'lucide-react';

export interface SearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  wrapperClassName?: string;
}

export function SearchInput({
  wrapperClassName = '',
  className = '',
  ...rest
}: SearchInputProps) {
  return (
    <div className={`relative min-w-[200px] flex-1 ${wrapperClassName}`.trim()}>
      <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--glow-text-subtle)]" />
      <input
        type="text"
        className={`w-full rounded-xl border border-[var(--glow-border)] bg-[var(--glow-well)] py-1.5 pr-3 pl-8 text-[12px] text-[var(--glow-text)] placeholder-[var(--glow-text-subtle)] outline-none focus:border-[var(--glow-ink)] ${className}`.trim()}
        {...rest}
      />
    </div>
  );
}
