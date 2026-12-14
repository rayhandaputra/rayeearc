import { createPage } from '~/builder/page';
import * as UI from '~/components/features/glow';
import type { GlowData } from '~/modules/glow/constant';
import { SelfCareBoard } from '~/modules/glow/sections';

export { loader } from '~/modules/glow/server';

// Tab Self-care: routine per hari + products.
export default createPage<GlowData>(() =>
  UI.GlowStack().body(SelfCareBoard()),
);
