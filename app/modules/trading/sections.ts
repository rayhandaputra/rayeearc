import * as Shared from '~/components/shared';
import * as Feature from '~/components/features/trading';
import {
  BIAS_ACTION,
  BIAS_CONFIDENCE,
  BIAS_DIRECTIONS,
  BIAS_FIELDS,
  BIAS_FOOTNOTE,
  BIAS_INSTRUMENT,
  BIAS_REASON_LABEL,
  BIAS_REASON_PLACEHOLDER,
  CHECKLIST,
  CHECKLIST_TITLE,
  ECON_BADGE,
  ECON_EVENTS,
  JOURNAL,
  JOURNAL_LINK,
  QUICK_ACTIONS,
  QUICK_HINT,
  RISK_FIELDS,
  RISK_FOOTNOTE,
  RISK_RESULT_LABEL,
  RISK_RESULT_VALUE,
  SESSION_LABEL,
  SESSION_MODES,
  TRADING_STATS,
  WATCHLIST,
  WATCHLIST_ADD,
  WATCHLIST_FILTERS,
  WATCHLIST_FOOTER,
  WATCHLIST_SORT,
  WATCHLIST_SUBMIT,
  WATCHLIST_TABS,
  WEEK_BARS,
  WEEK_LABEL,
  WEEK_STATS,
  WEEK_STATS_TITLE,
  WATCHLIST_LABEL,
  FLOW_STEPS,
} from './constant';

export const TradingHeader = () =>
  Feature.TradingToolbar(WEEK_LABEL, WATCHLIST_LABEL, SESSION_LABEL)
    .modes(SESSION_MODES)
    .backTo('/');

export const FlowStepsRow = () => Feature.FlowSteps().steps(FLOW_STEPS);

export const SummaryRow = () => Shared.StatStrip().cards(TRADING_STATS).columns('4');

export const Watchlist = () =>
  Feature.WatchlistPanel()
    .tabs(WATCHLIST_TABS)
    .filters(WATCHLIST_FILTERS)
    .sort(WATCHLIST_SORT)
    .search('Cari...')
    .add(WATCHLIST_ADD)
    .items(WATCHLIST)
    .footer(WATCHLIST_FOOTER, WATCHLIST_SUBMIT);

export const BiasToday = () =>
  Feature.BiasPanel('BIAS hari ini', BIAS_INSTRUMENT)
    .directions(BIAS_DIRECTIONS)
    .reason(BIAS_REASON_LABEL, BIAS_REASON_PLACEHOLDER)
    .fields(BIAS_FIELDS)
    .confidence(BIAS_CONFIDENCE)
    .action(BIAS_ACTION)
    .footnote(BIAS_FOOTNOTE);

export const EconCalendarPanel = () =>
  Feature.EconCalendar('Kalender ekonomi', ECON_BADGE).events(ECON_EVENTS);

export const QuickEntry = () => Shared.QuickEntryBar().hint(QUICK_HINT).actions(QUICK_ACTIONS);

export const EntryChecklistCard = () => Shared.EntryChecklist(CHECKLIST_TITLE).items(CHECKLIST);

export const RiskCalc = () =>
  Feature.RiskCalculator('Kalkulator risiko')
    .fields(RISK_FIELDS)
    .result(RISK_RESULT_LABEL, RISK_RESULT_VALUE)
    .footnote(RISK_FOOTNOTE);

export const RecentJournal = () => Feature.TradeJournal('Jurnal terakhir', JOURNAL_LINK).items(JOURNAL);

export const WeekStatsPanel = () =>
  Feature.WeekStats(WEEK_STATS_TITLE).stats(WEEK_STATS).bars(WEEK_BARS);
