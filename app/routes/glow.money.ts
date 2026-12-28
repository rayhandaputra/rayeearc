import type { ShouldRevalidateFunction } from 'react-router';
import { createPage } from '~/builder/page';
import { MobileMoneyViewBlock } from '~/components/features/mobile-pwa';
import type { GlowData } from '~/modules/glow/constant';

export { moneyLoader as loader } from '~/modules/glow/server';

export const shouldRevalidate: ShouldRevalidateFunction = ({ currentUrl, nextUrl }) =>
  currentUrl.pathname === nextUrl.pathname && currentUrl.search !== nextUrl.search;

// Tab Money: Mobile-first 1:1 paritas data dengan TV Dashboard (/api/tv/family-health).
export default createPage<GlowData>(() => MobileMoneyViewBlock());
