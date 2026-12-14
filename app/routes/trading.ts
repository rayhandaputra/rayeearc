import { createPage } from '~/builder/page';
import * as UI from '~/components/core';
import type { TradingData } from '~/modules/trading/constant';
import {
  BiasToday,
  EconCalendarPanel,
  EntryChecklistCard,
  FlowStepsRow,
  QuickEntry,
  RecentJournal,
  RiskCalc,
  SummaryRow,
  TradingHeader,
  Watchlist,
  WeekStatsPanel,
} from '~/modules/trading/sections';

export { loader } from '~/modules/trading/server';

export default createPage<TradingData>(() =>
  UI.HudShell()
    .stageScroll(true)
    .main(
      TradingHeader(),
      FlowStepsRow(),
      SummaryRow(),
      UI.Grid(2).body(
        UI.Grid(1).body(Watchlist(), QuickEntry()),
        UI.Grid(1).body(BiasToday(), EconCalendarPanel()),
      ),
    )
    .rail(EntryChecklistCard(), RiskCalc(), RecentJournal(), WeekStatsPanel()),
);
