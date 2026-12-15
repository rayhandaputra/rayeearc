import type { ReactNode } from 'react';
import { toInvitationThemeStyle } from '~/builder/theme';
import type { InvitationThemeTokens } from '~/builder/types';

type InvitationShellProps = {
  theme?: Partial<InvitationThemeTokens>;
  frameWidth?: 'sm' | 'md';
  children?: ReactNode;
};

export function InvitationShell({
  theme,
  frameWidth = 'sm',
  children,
}: InvitationShellProps) {
  const themeStyle = toInvitationThemeStyle(theme);
  const frameClass =
    frameWidth === 'md'
      ? 'mx-auto min-h-screen w-full max-w-[480px] bg-[var(--inv-surface)] shadow-xl sm:my-6 sm:min-h-[calc(100vh-3rem)] sm:overflow-hidden sm:rounded-[var(--inv-radius)] sm:border sm:border-[var(--inv-border)]'
      : 'mx-auto min-h-screen w-full max-w-[430px] bg-[var(--inv-surface)] shadow-xl sm:my-6 sm:min-h-[calc(100vh-3rem)] sm:overflow-hidden sm:rounded-[var(--inv-radius)] sm:border sm:border-[var(--inv-border)]';

  return (
    <div
      style={themeStyle}
      className="min-h-screen w-full bg-[var(--inv-bg)] text-[var(--inv-ink)] font-[var(--inv-font-body)] antialiased sm:py-1"
    >
      <main className={frameClass}>{children}</main>
    </div>
  );
}
