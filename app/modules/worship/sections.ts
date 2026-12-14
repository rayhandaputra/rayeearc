import * as Core from '~/components/core';
import * as Shared from '~/components/shared';
import * as Feature from '~/components/features/worship';
import {
  COMPOSER_ACTION,
  COMPOSER_ASIDE,
  COMPOSER_CHECKS,
  COMPOSER_FIELDS,
  COMPOSER_FOOTNOTE,
  DATE_LABEL,
  DUAS,
  DUA_ACTIONS,
  DUA_ADD,
  DUA_FILTERS,
  DUA_FOOTER,
  DUA_SORT,
  DUA_TABS,
  FASTING,
  FASTING_TITLE,
  HABITS,
  HABIT_ADD,
  HABIT_TITLE,
  HIJRI_BADGE,
  HIJRI_EVENTS,
  LOCATION_LABEL,
  PERIOD_VIEWS,
  PRAYER_NOTE,
  PRAYER_TIMES,
  QUICK_ACTIONS,
  QUICK_HINT,
  TASBIH_CHIPS,
  TASBIH_PRESET,
  TASBIH_TARGET,
  TILAWAH_ACTION,
  TILAWAH_FOOTNOTE,
  TILAWAH_ROWS,
  TILAWAH_TITLE,
  WORSHIP_STATS,
} from './constant';

export const WorshipHeader = () =>
  Core.PageToolbar(DATE_LABEL, LOCATION_LABEL).views(PERIOD_VIEWS).backTo('/');

export const PrayerTimesRow = () =>
  Feature.PrayerTimes('Waktu sholat hari ini', PRAYER_NOTE).times(PRAYER_TIMES);

export const SummaryRow = () => Shared.StatStrip().cards(WORSHIP_STATS).columns('4');

export const DuaLibraryPanel = () =>
  Feature.DuaLibrary()
    .tabs(DUA_TABS)
    .filters(DUA_FILTERS)
    .sort(DUA_SORT)
    .search('Cari...')
    .add(DUA_ADD)
    .rows(DUAS)
    .footer(DUA_FOOTER, DUA_ACTIONS);

export const DuaComposerPanel = () =>
  Feature.DuaComposer('Tulis dan simpan doa', COMPOSER_ASIDE)
    .fields(COMPOSER_FIELDS)
    .checks(COMPOSER_CHECKS)
    .action(COMPOSER_ACTION)
    .footnote(COMPOSER_FOOTNOTE);

export const HijriCalendarPanel = () =>
  Feature.HijriCalendar('Kalender hijriah', HIJRI_BADGE).events(HIJRI_EVENTS);

export const QuickEntry = () => Shared.QuickEntryBar().hint(QUICK_HINT).actions(QUICK_ACTIONS);

export const HabitPanel = () => Feature.HabitList(HABIT_TITLE).rows(HABITS).add(HABIT_ADD);

export const TasbihPanel = () =>
  Feature.TasbihCounter('Tasbih', TASBIH_PRESET).targetNote(TASBIH_TARGET).chips(TASBIH_CHIPS);

export const TilawahPanel = () =>
  Core.ProgressList(TILAWAH_TITLE)
    .rows(TILAWAH_ROWS)
    .footnote(TILAWAH_FOOTNOTE)
    .action(TILAWAH_ACTION);

export const FastingPanel = () => Shared.WaitingList(FASTING_TITLE).rows(FASTING);
