import { createElement } from 'react';
import { block } from '~/builder/node';
import { LandingFooter } from '../ui/landing-footer';
import type { LandingConfig, LandingFooterLink } from '../types';

export function LandingFooterBlock(props: {
  config: LandingConfig;
  footerLinks: LandingFooterLink[];
}) {
  return block(() => createElement(LandingFooter, props));
}
