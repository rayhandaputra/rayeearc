import { createElement } from 'react';
import { block } from '~/builder/node';
import type { GlowInitialPayload } from '~/components/features/glow/types';
import { MobilePwaShell as View } from './MobilePwaShell';

export { MobilePwaShell } from './MobilePwaShell';
export { TvQrScannerPanel } from './TvQrScannerPanel';

export function MobilePwaShellBlock(initial: GlowInitialPayload) {
  return block(() => createElement(View, { initial }));
}
