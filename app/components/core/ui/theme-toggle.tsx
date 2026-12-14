import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';

type ThemeMode = 'dark' | 'light';

const STORAGE_KEY = 'app-theme';

export function useThemeMode() {
  const [mode, setMode] = useState<ThemeMode>(() => {
    if (typeof document === 'undefined') return 'light';
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  });

  const toggle = () => {
    const next: ThemeMode = mode === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* abaikan jika storage tidak tersedia */
    }
    setMode(next);
  };

  return { mode, toggle };
}

export function ThemeToggle() {
  const { mode, toggle } = useThemeMode();
  const Icon = mode === 'dark' ? Sun : Moon;

  return (
    <button
      type="button"
      title={mode === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
      aria-label="Ganti tema"
      onClick={toggle}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line/10 bg-neutral/[0.06] text-slate-400 transition-colors hover:border-cyan-400/50 hover:bg-cyan-500/15 hover:text-cyan-200"
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}
