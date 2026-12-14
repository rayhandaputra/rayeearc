import { createElement } from 'react';
import { block } from '~/builder/node';
import { GlowScheduleView } from '../ui/glow-schedule';

export function GlowSchedule() {
  return block(() => createElement(GlowScheduleView));
}
