import { createElement } from 'react';
import { DayRecap as View } from '../ui/day-recap';
import { block } from '~/builder/node';
import type { RecapRow } from '../types';

/** @example UI.DayRecap('Rekap hari ini', 'Format standup').rows(RECAP).action('Salin untuk laporan kantor') */
export function DayRecap(title: string, formatLabel: string) {
  let rows: RecapRow[] = [];
  let actionLabel = '';
  const self = Object.assign(
    block(() => createElement(View, { title, formatLabel, rows, actionLabel })),
    {
      rows(v: RecapRow[]) {
        rows = v;
        return self;
      },
      action(v: string) {
        actionLabel = v;
        return self;
      },
    },
  );
  return self;
}
