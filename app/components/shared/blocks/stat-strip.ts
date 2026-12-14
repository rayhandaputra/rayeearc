import { createElement } from 'react';
import { StatStrip as View } from '../ui/stat-strip';
import { block } from '~/builder/node';
import type { StatStripCard } from '~/components/shared/types';

/** @example UI.StatStrip().cards(SUMMARY_CARDS).columns('4') */
export function StatStrip() {
  let cards: StatStripCard[] = [];
  let columns: '3' | '4' = '3';
  const self = Object.assign(
    block(() => createElement(View, { cards, columns })),
    {
      cards(v: StatStripCard[]) {
        cards = v;
        return self;
      },
      columns(v: '3' | '4') {
        columns = v;
        return self;
      },
    },
  );
  return self;
}
