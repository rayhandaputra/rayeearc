import { createElement } from 'react';
import { block } from '~/builder/node';
import { GlowHeroView } from '../ui/glow-hero';

export function GlowHero() {
  return block(() => createElement(GlowHeroView));
}
