export const themes = {
  default: { primary: '#2563eb', surface: '#ffffff', radius: '8px' },
  appleLike: { primary: '#007aff', surface: '#f5f5f7', radius: '14px' },
  hudDark: { primary: '#38bdf8', surface: '#090b0f', radius: '12px' },
  light: { primary: '#0891b2', surface: '#f4f1f2', radius: '12px' },
} as const;

export type ThemeName = keyof typeof themes;

export const activeThemeName: ThemeName = 'light';
export const activeTheme = themes[activeThemeName];
