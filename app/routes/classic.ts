import { createPage } from '~/builder/page';
import * as UI from '~/components/core';
import type { DashboardData } from '~/modules/dashboard/constant';
import {
  AnalysisBar,
  AssetIris,
  DailyBrief,
  DomainPanel,
  FinanceBrief,
  FocusSessions,
  InteractionsPanel,
  OverviewToolsPanel,
  TopStage,
} from '~/modules/dashboard/sections';

export { loader } from '~/modules/dashboard/server';

export default createPage<DashboardData>((data) =>
  UI.HudShell()
    .main(
      TopStage(data),
      AssetIris(data),
      AnalysisBar(),
    )
    .rail(
      InteractionsPanel(),
      DomainPanel(),
      DailyBrief(),
      FinanceBrief(),
      FocusSessions(),
      OverviewToolsPanel(),
    ),
);
