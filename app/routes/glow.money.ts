import type { ShouldRevalidateFunction } from 'react-router';
import { createPage } from '~/builder/page';
import { CatatuMoneyViewBlock } from '~/components/features/mobile-pwa';
import type { GlowData } from '~/modules/glow/constant';

export { moneyLoader as loader } from '~/modules/glow/server';

export const shouldRevalidate: ShouldRevalidateFunction = ({ currentUrl, nextUrl }) =>
  currentUrl.pathname === nextUrl.pathname && currentUrl.search !== nextUrl.search;

// Tab Money: Catatu Mobile-first UI (4 tab: Catat, Pengingat, Rencana, Laporan) di atas BE Akuntansi & Budgeting.
export default createPage<GlowData>(() => CatatuMoneyViewBlock());
