import { createElement } from 'react';
import { block } from '~/builder/node';
import type { GlowInitialPayload } from '~/components/features/glow/types';
import { MobilePwaShell as View } from './MobilePwaShell';
import { MobileMoneyView as MoneyView } from './money/MobileMoneyView';
import { CatatuShell as CatatuView } from './money/catatu/CatatuShell';

export { MobilePwaShell } from './MobilePwaShell';
export { TvQrScannerPanel } from './TvQrScannerPanel';
export { MobileMoneyView } from './money/MobileMoneyView';
export { CatatuShell } from './money/catatu/CatatuShell';

export function MobilePwaShellBlock(initial: GlowInitialPayload) {
  return block(() => createElement(View, { initial }));
}

export function MobileMoneyViewBlock() {
  return block(() => createElement(MoneyView));
}

export function CatatuMoneyViewBlock() {
  return block(() => createElement(CatatuView));
}
