import type { ShouldRevalidateFunction } from 'react-router';
import { createPage } from '~/builder/page';
import * as UI from '~/components/features/glow';
import type { GlowData } from '~/modules/glow/constant';

export { moneyLoader as loader } from '~/modules/glow/server';

export const shouldRevalidate: ShouldRevalidateFunction = () => false;

export default createPage<GlowData>(() =>
  UI.GlowStack().body(UI.GlowUser()),
);
