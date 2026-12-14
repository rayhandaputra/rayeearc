import { createElement } from 'react';
import { block } from '~/builder/node';
import { GlowMoneyView } from '../ui/glow-money';

/** @example UI.GlowMoney() — konten tab Money */
export function GlowMoney() {
  return block(() => createElement(GlowMoneyView));
}
