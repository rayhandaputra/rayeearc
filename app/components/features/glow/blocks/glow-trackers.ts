import { createElement } from 'react';
import { block } from '~/builder/node';
import { GlowTrackersView } from '../ui/glow-trackers';

export function GlowTrackers() {
  return block(() => createElement(GlowTrackersView));
}
