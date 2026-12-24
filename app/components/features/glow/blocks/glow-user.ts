import { createElement } from 'react';
import { block } from '~/builder/node';
import { GlowUserView } from '../ui/glow-user';

/** @example UI.GlowUser() — konten tab Users */
export function GlowUser() {
  return block(() => createElement(GlowUserView));
}
