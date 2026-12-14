import { createElement } from 'react';
import { block } from '~/builder/node';
import { LandingHero } from '../ui/landing-hero';
import type { LandingHeroSlide } from '../types';

export function LandingHeroBlock(props: { slides: LandingHeroSlide[] }) {
  return block(() => createElement(LandingHero, props));
}
