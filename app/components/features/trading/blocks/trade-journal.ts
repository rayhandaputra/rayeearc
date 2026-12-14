import { createElement } from 'react';
import { TradeJournal as View } from '../ui/trade-journal';
import { block } from '~/builder/node';
import type { JournalEntry } from '../types';

/** @example UI.TradeJournal('Jurnal terakhir', 'Lihat jurnal').items(JOURNAL) */
export function TradeJournal(title: string, linkLabel: string) {
  let items: JournalEntry[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, linkLabel, items })),
    {
      items(v: JournalEntry[]) {
        items = v;
        return self;
      },
    },
  );
  return self;
}
