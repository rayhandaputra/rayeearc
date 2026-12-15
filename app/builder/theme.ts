import type { CSSProperties } from 'react';
import type { InvitationThemeTokens } from './types';

export const themes = {
  default: { primary: '#2563eb', surface: '#ffffff', radius: '8px' },
  appleLike: { primary: '#007aff', surface: '#f5f5f7', radius: '14px' },
  hudDark: { primary: '#38bdf8', surface: '#090b0f', radius: '12px' },
  light: { primary: '#0891b2', surface: '#f4f1f2', radius: '12px' },
} as const;

export type ThemeName = keyof typeof themes;

export const activeThemeName: ThemeName = 'light';
export const activeTheme = themes[activeThemeName];

/** Konversi token tema undangan menjadi CSS variables (`--inv-*`) untuk wrapper template. */
export function toInvitationThemeStyle(
  tokens?: Partial<InvitationThemeTokens>,
): CSSProperties {
  if (!tokens) return {};
  const vars: Record<string, string> = {};
  if (tokens.bg) vars['--inv-bg'] = tokens.bg;
  if (tokens.surface) vars['--inv-surface'] = tokens.surface;
  if (tokens.surfaceMuted) vars['--inv-surface-muted'] = tokens.surfaceMuted;
  if (tokens.ink) vars['--inv-ink'] = tokens.ink;
  if (tokens.muted) vars['--inv-muted'] = tokens.muted;
  if (tokens.accent) vars['--inv-accent'] = tokens.accent;
  if (tokens.accentSoft) vars['--inv-accent-soft'] = tokens.accentSoft;
  if (tokens.onAccent) vars['--inv-on-accent'] = tokens.onAccent;
  if (tokens.border) vars['--inv-border'] = tokens.border;
  if (tokens.radius) vars['--inv-radius'] = tokens.radius;
  if (tokens.fontDisplay) vars['--inv-font-display'] = tokens.fontDisplay;
  if (tokens.fontBody) vars['--inv-font-body'] = tokens.fontBody;
  return vars as CSSProperties;
}
