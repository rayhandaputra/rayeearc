import { createElement } from 'react';
import { WeekStats as View } from '../ui/week-stats';
import { block } from '~/builder/node';
import type { WeekStat } from '../types';

/** @example UI.WeekStats('Statistik pekan ini').stats(WEEK_STATS).bars([5, 3, 7, 4, 6]) */
export function WeekStats(title: string) {
  let stats: WeekStat[] = [];
  let bars: number[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, stats, bars })),
    {
      stats(v: WeekStat[]) {
        stats = v;
        return self;
      },
      bars(v: number[]) {
        bars = v;
        return self;
      },
    },
  );
  return self;
}
