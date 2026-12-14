import { createPage } from '~/builder/page';
import * as UI from '~/components/core';
import type { FinanceData } from '~/modules/finance/constant';
import {
  Budgets,
  FinanceHeader,
  Insight,
  Ledger,
  PerCategory,
  QuickEntry,
  SpendCalendar,
  SummaryRow,
  UpcomingBills,
  WeeklyCashflow,
} from '~/modules/finance/sections';

export { loader } from '~/modules/finance/server';

export default createPage<FinanceData>(() =>
  UI.HudShell()
    .stageScroll(true)
    .main(
      FinanceHeader(),
      SummaryRow(),
      UI.Grid(2).body(
        UI.Grid(1).body(Ledger(), QuickEntry()),
        UI.Grid(1).body(PerCategory(), SpendCalendar()),
      ),
    )
    .rail(Insight(), WeeklyCashflow(), Budgets(), UpcomingBills()),
);
