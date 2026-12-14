import { createElement } from 'react';
import { block } from '~/builder/node';
import type { GlowInitialPayload } from '../types';
import { GlowShell as View } from '../ui/glow-shell';

/** @example UI.GlowShell(initial) — layout route glow, konten dari <Outlet/> tiap tab */
export function GlowShell(initial: GlowInitialPayload) {
  return block(() => createElement(View, { initial }));
}
