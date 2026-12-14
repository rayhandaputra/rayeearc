import { createElement } from 'react';
import { block } from '~/builder/node';
import { GlowWeekStripView } from '../ui/glow-week-strip';

export function GlowWeekStrip() {
  return block(() => createElement(GlowWeekStripView));
}
