import { createElement } from 'react';
import { DayTimeline as View } from '../ui/day-timeline';
import { block } from '~/builder/node';
import type { TimelineBlock } from '../types';

/** @example UI.DayTimeline('Garis waktu hari ini').blocks(TIMELINE).note('Dz = ibadah') */
export function DayTimeline(title: string) {
  let blocks: TimelineBlock[] = [];
  let note: string | undefined;
  const self = Object.assign(
    block(() => createElement(View, { title, blocks, note })),
    {
      blocks(v: TimelineBlock[]) {
        blocks = v;
        return self;
      },
      note(v: string) {
        note = v;
        return self;
      },
    },
  );
  return self;
}
