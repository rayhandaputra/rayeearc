import { createPage } from '~/builder/page';
import * as UI from '~/components/features/glow';
import type { GlowData } from '~/modules/glow/constant';
import { CalendarGrid, CalendarHighlights } from '~/modules/glow/sections';

export { loader } from '~/modules/glow/server';

// Tab Calendar: grid bulanan + highlights.
export default createPage<GlowData>(() =>
  UI.GlowCalendarPage().body(
    CalendarGrid(),
    CalendarHighlights(),
  ),
);
