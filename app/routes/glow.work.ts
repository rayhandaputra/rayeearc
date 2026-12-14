import { createPage } from '~/builder/page';
import * as UI from '~/components/features/glow';
import type { GlowData } from '~/modules/glow/constant';
import { WorkAgenda, WorkBacklog } from '~/modules/glow/sections';

export { loader } from '~/modules/glow/server';

// Tab Work: agenda tugas + carried over & next 7 days.
export default createPage<GlowData>(() =>
  UI.GlowWorkColumns().body(
    WorkAgenda(),
    WorkBacklog(),
  ),
);
