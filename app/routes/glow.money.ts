import type { ShouldRevalidateFunction } from 'react-router';
import { createPage } from '~/builder/page';
import * as UI from '~/components/features/glow';
import type { GlowData } from '~/modules/glow/constant';
import { GlowMoney } from '~/modules/glow/money/sections';

export { moneyLoader as loader } from '~/modules/glow/server';

export const shouldRevalidate: ShouldRevalidateFunction = ({ currentUrl, nextUrl }) =>
  currentUrl.pathname === nextUrl.pathname && currentUrl.search !== nextUrl.search;

// Tab Money: overview + spending + bills + income.
export default createPage<GlowData>(() =>
  UI.GlowStack().body(GlowMoney()),
);
