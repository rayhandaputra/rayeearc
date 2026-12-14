import { createElement } from 'react';
import { PillBarChart as View } from '../ui/pill-bar-chart';
import { block } from '~/builder/node';
import type { BarItem } from '../types';

/** @example UI.PillBarChart().items(FOCUS_SESSIONS).max("8").mid("4") */
export function PillBarChart() {
  let items: BarItem[] = [];
  let maxLabel = '4M';
  let midLabel = '2M';
  const self = Object.assign(
    block(() => createElement(View, { items, maxLabel, midLabel })),
    {
      items(v: BarItem[]) {
        items = v;
        return self;
      },
      max(v: string) {
        maxLabel = v;
        return self;
      },
      mid(v: string) {
        midLabel = v;
        return self;
      },
    },
  );
  return self;
}
