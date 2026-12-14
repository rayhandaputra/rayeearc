import { createElement } from 'react';
import { WaitingList as View } from '../ui/waiting-list';
import { block } from '~/builder/node';
import type { WaitingRow } from '~/components/shared/types';

/** @example UI.WaitingList('Menunggu pihak lain').rows(WAITING) */
export function WaitingList(title: string) {
  let rows: WaitingRow[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, rows })),
    {
      rows(v: WaitingRow[]) {
        rows = v;
        return self;
      },
    },
  );
  return self;
}
