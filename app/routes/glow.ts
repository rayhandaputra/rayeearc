import { createPage } from '~/builder/page';
import * as UI from '~/components/features/glow';
import type { GlowData } from '~/modules/glow/constant';

export { loader } from '~/modules/glow/server';

// Layout Glow: shell + nav tab (tab aktif dari URL). Konten tiap tab dari child route.
export default createPage<GlowData>((data) => UI.GlowShell(data.initial));
