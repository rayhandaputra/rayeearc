import { createPage } from '~/builder/page';
import * as UI from '~/components/core';
import type { WorkData } from '~/modules/work/constant';
import {
  ActiveChecklist,
  Deadlines,
  FocusHistory,
  PomodoroPanel,
  ProjectsPanel,
  QuickEntry,
  RecapPanel,
  SummaryRow,
  TaskList,
  Timeline,
  WaitingPanel,
  WorkHeader,
} from '~/modules/work/sections';

export { loader } from '~/modules/work/server';

export default createPage<WorkData>(() =>
  UI.HudShell()
    .stageScroll(true)
    .main(
      WorkHeader(),
      Timeline(),
      SummaryRow(),
      UI.Grid(2).body(
        UI.Grid(1).body(TaskList(), QuickEntry()),
        UI.Grid(1).body(PomodoroPanel(), Deadlines()),
      ),
    )
    .rail(
      ActiveChecklist(),
      WaitingPanel(),
      ProjectsPanel(),
      RecapPanel(),
      FocusHistory(),
    ),
);
