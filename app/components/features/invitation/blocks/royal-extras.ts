import { createElement } from 'react';
import { block } from '~/builder/node';
import { RoyalBottomNav, RoyalPetalsOverlay } from '../ui/royal-ornaments';

/**
 * Overlay partikel kelopak lembut untuk template bernuansa klasik/royal.
 * @example Inv.RoyalBackdrop()
 */
export function RoyalBackdrop() {
  return block(() => createElement(RoyalPetalsOverlay));
}

/**
 * Navigasi cepat melayang di bagian bawah layar ponsel setelah sampul dibuka.
 * @example Inv.BottomNav()
 */
export function BottomNav() {
  return block(() => createElement(RoyalBottomNav));
}
