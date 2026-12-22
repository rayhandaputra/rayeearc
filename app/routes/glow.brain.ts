import { createPage } from '~/builder/page';
import * as UI from '~/components/features/glow';
import type { GlowData } from '~/modules/glow/constant';
import { GlowBrain } from '~/modules/brain/sections';

export { loader } from '~/modules/glow/server';

// Tab Brain: RayeeArc Brain Dump & AI Agent
export default createPage<GlowData>(() =>
  UI.GlowStack().body(GlowBrain()),
);
