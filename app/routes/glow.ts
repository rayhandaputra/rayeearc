import { createPage } from '~/builder/page';
import { MobilePwaShellBlock } from '~/components/features/mobile-pwa';
import type { GlowData } from '~/modules/glow/constant';

export { loader } from '~/modules/glow/server';

// Override UI shell ke tampilan baru mobile-first PWA.
export default createPage<GlowData>((data) => MobilePwaShellBlock(data.initial));
