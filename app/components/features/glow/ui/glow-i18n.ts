import {
  fillGlowVars,
  glowIntlLocale,
  glowWeekdayName,
  resolveGlowLabel,
  type GlowKey,
} from '~/modules/glow/i18n';
import { useGlowStore } from './glow-context';

export function useGlowI18n() {
  const { state } = useGlowStore();
  const locale = state.locale ?? 'EN';
  const intlLocale = glowIntlLocale(locale);

  return {
    locale,
    intlLocale,
    t: (key: GlowKey, vars?: Record<string, string | number>) =>
      fillGlowVars(resolveGlowLabel(locale, key), vars),
    formatDate: (date: Date, opts?: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(intlLocale, opts).format(date),
    weekdayName: (englishName: string) => glowWeekdayName(intlLocale, englishName),
  };
}
