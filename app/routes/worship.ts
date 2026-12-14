import { createPage } from '~/builder/page';
import * as UI from '~/components/core';
import type { WorshipData } from '~/modules/worship/constant';
import {
  DuaComposerPanel,
  DuaLibraryPanel,
  FastingPanel,
  HabitPanel,
  HijriCalendarPanel,
  PrayerTimesRow,
  QuickEntry,
  SummaryRow,
  TasbihPanel,
  TilawahPanel,
  WorshipHeader,
} from '~/modules/worship/sections';

export { loader } from '~/modules/worship/server';

export default createPage<WorshipData>(() =>
  UI.HudShell()
    .stageScroll(true)
    .main(
      WorshipHeader(),
      PrayerTimesRow(),
      SummaryRow(),
      UI.Grid(2).body(
        UI.Grid(1).body(DuaLibraryPanel(), QuickEntry()),
        UI.Grid(1).body(DuaComposerPanel(), HijriCalendarPanel()),
      ),
    )
    .rail(HabitPanel(), TasbihPanel(), TilawahPanel(), FastingPanel()),
);
