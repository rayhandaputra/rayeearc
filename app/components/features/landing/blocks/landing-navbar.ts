import { createElement } from 'react';
import { block } from '~/builder/node';
import { LandingNavbar } from '../ui/landing-navbar';
import type { LandingConfig, LandingNavItem } from '../types';

export function LandingNavbarBlock(props: { config: LandingConfig; navItems: LandingNavItem[] }) {
  return block(() => createElement(LandingNavbar, props));
}
