import { createPage } from '~/builder/page';
import * as UI from '~/components/features/glow';
import type { GlowData } from '~/modules/glow/constant';
import { GroceriesBoard, WeeklyMeals } from '~/modules/glow/sections';

export { loader } from '~/modules/glow/server';

// Tab Groceries: lists + detail + meals this week.
export default createPage<GlowData>(() =>
  UI.GlowStack().body(
    GroceriesBoard(),
    WeeklyMeals(),
  ),
);
