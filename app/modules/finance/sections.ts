import * as Shared from '~/components/shared';
import * as Feature from '~/components/features/finance';
import {
  BILLS,
  BUDGETS,
  CATEGORY_SLICES,
  DAILY_AMOUNTS,
  FINANCE_STATS,
  INSIGHT_BODY,
  INSIGHT_CHIPS,
  LEDGER_FILTERS,
  LEDGER_TABS,
  MONTH,
  QUICK_ACTIONS,
  QUICK_HINT,
  SEARCH_PLACEHOLDER,
  SUMMARY_LABEL,
  TOP_SPENDS,
  TOTAL_LABEL,
  TRANSACTIONS,
  WEEK_FLOWS,
} from './constant';

export const FinanceHeader = () => Feature.FinanceToolbar(MONTH.label, 'Semua akun', '/');

export const SummaryRow = () => Shared.StatStrip().cards(FINANCE_STATS);

export const Ledger = () =>
  Feature.LedgerPanel()
    .tabs(LEDGER_TABS)
    .filters(LEDGER_FILTERS)
    .search(SEARCH_PLACEHOLDER)
    .rows(TRANSACTIONS)
    .summary(SUMMARY_LABEL, TOTAL_LABEL);

export const PerCategory = () =>
  Feature.CategoryDonut('Per kategori')
    .slices(CATEGORY_SLICES)
    .center('Sisa', 'Rp 2,4 jt')
    .top(TOP_SPENDS);

export const SpendCalendar = () =>
  Feature.SpendHeatmap('Kalender pengeluaran').month(MONTH).amounts(DAILY_AMOUNTS);

export const QuickEntry = () => Shared.QuickEntryBar().hint(QUICK_HINT).actions(QUICK_ACTIONS);

export const Insight = () =>
  Feature.InsightCard('Insight bulan ini').body(INSIGHT_BODY).chips(INSIGHT_CHIPS);

export const WeeklyCashflow = () => Feature.CashflowChart('Arus kas per minggu').weeks(WEEK_FLOWS);

export const Budgets = () => Feature.BudgetBars('Anggaran per kategori').items(BUDGETS);

export const UpcomingBills = () => Feature.BillsList('Tagihan terdekat').items(BILLS);
