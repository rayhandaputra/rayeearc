import { createElement } from 'react';
import { StreamChart as View } from '../ui/stream-chart';
import { block } from '~/builder/node';
import type { MilestonePoint } from '../types';

/** @example UI.StreamChart("Interactions").points(MILESTONES) */
export function StreamChart(title: string) {
  let points: MilestonePoint[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, points })),
    {
      points(v: MilestonePoint[]) {
        points = v;
        return self;
      },
    },
  );
  return self;
}
