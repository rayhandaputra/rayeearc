import { createElement } from 'react';
import { SpendHeatmap as View } from '../ui/spend-heatmap';
import { block } from '~/builder/node';
import type { CalendarMonth } from '~/components/shared/types';

/** @example UI.SpendHeatmap('Kalender pengeluaran').month(CALENDAR_MONTH).amounts(DAILY_AMOUNTS) */
export function SpendHeatmap(title: string) {
  let month: CalendarMonth = { label: '', firstWeekday: 0, days: 30, today: 0 };
  let amounts: number[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, month, amounts })),
    {
      month(v: CalendarMonth) {
        month = v;
        return self;
      },
      amounts(v: number[]) {
        amounts = v;
        return self;
      },
    },
  );
  return self;
}
