import { createElement } from 'react';
import { block } from '~/builder/node';
import { LandingAbout } from '../ui/landing-about';
import type { LandingAboutContent } from '../types';

export function LandingAboutBlock(props: { about: LandingAboutContent }) {
  return block(() => createElement(LandingAbout, props));
}
