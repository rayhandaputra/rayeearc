import { createPage } from '~/builder/page';
import * as UI from '~/components/features/glow';
import type { GlowData } from '~/modules/glow/constant';

export { moneyLoader as loader } from '~/modules/glow/server';

export default createPage<GlowData>(() =>
  UI.GlowStack().body(UI.GlowUser()),
);
