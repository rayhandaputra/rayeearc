import { createElement } from 'react';
import { BillsList as View } from '../ui/bills-list';
import { block } from '~/builder/node';
import type { BillItem } from '../types';

/** @example UI.BillsList('Tagihan terdekat').items(BILLS) */
export function BillsList(title: string) {
  let items: BillItem[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, items })),
    {
      items(v: BillItem[]) {
        items = v;
        return self;
      },
    },
  );
  return self;
}
