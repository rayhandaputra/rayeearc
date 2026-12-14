import { createPage } from '~/builder/page';
import * as UI from '~/components/features/glow';
import type { GlowData } from '~/modules/glow/constant';
import {
  GlowCategoryRow,
  GlowHabits,
  GlowHero,
  GlowReminders,
  GlowSchedule,
  GlowTrackers,
  GlowUpcoming,
  GlowWeekStrip,
  GlowEconomicCalendar,
} from '~/modules/glow/sections';

export { loader } from '~/modules/glow/server';

// Tab Today: agenda rutinitas + kolom jadwal/tracker.
export default createPage<GlowData>(() =>
  UI.GlowStack().body(
    GlowHero(),
    GlowWeekStrip(),
    GlowCategoryRow(),
    UI.GlowColumns().body(
      GlowSchedule(),
      GlowTrackers(),
      GlowEconomicCalendar(),
      UI.GlowStack().body(
        GlowUpcoming(),
        GlowReminders(),
        GlowHabits(),
      ),
    ),
  ),
);
