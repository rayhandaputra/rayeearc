import { createElement } from 'react';
import { FocusWeek as View } from '../ui/focus-week';
import { block } from '~/builder/node';
import type { FocusDay } from '../types';

/** @example UI.FocusWeek('Fokus 7 hari').days(FOCUS_DAYS) */
export function FocusWeek(title: string) {
  let days: FocusDay[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, days })),
    {
      days(v: FocusDay[]) {
        days = v;
        return self;
      },
    },
  );
  return self;
}
