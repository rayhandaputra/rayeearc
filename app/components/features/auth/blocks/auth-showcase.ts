import { createElement } from 'react';
import { block } from '~/builder/node';
import { AuthShowcase } from '../ui/auth-showcase';
import type { AuthPortalShowcase } from '../types';

export function AuthShowcaseBlock(props: { showcase: AuthPortalShowcase }) {
  return block(() => createElement(AuthShowcase, props));
}
