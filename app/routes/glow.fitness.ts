import { createPage } from '~/builder/page';
import * as UI from '~/components/features/glow';
import type { GlowData } from '~/modules/glow/constant';
import { FitnessBoard } from '~/modules/glow/sections';

export { loader } from '~/modules/glow/server';

// Tab Fitness: workouts this week + log + training days.
export default createPage<GlowData>(() =>
  UI.GlowStack().body(FitnessBoard()),
);
