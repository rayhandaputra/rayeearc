import type { ShouldRevalidateFunction } from 'react-router';
import { createPage } from '~/builder/page';
import { MobilePwaShellBlock } from '~/components/features/mobile-pwa';
import type { GlowData } from '~/modules/glow/constant';

export { loader } from '~/modules/glow/server';

// Hindari re-fetch /glow/bootstrap saat pindah antar tab di dalam /glow/*.
export const shouldRevalidate: ShouldRevalidateFunction = ({
  currentUrl,
  nextUrl,
  defaultShouldRevalidate,
}) => {
  if (
    currentUrl.pathname.startsWith('/glow') &&
    nextUrl.pathname.startsWith('/glow') &&
    currentUrl.pathname !== '/glow/login' &&
    nextUrl.pathname !== '/glow/login'
  ) {
    return false;
  }
  return defaultShouldRevalidate;
};

// Override UI shell ke tampilan baru mobile-first PWA.
export default createPage<GlowData>((data) => MobilePwaShellBlock(data.initial));
