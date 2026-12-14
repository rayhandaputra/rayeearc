import { createElement } from 'react';
import { BudgetBars as View } from '../ui/budget-bars';
import { block } from '~/builder/node';
import type { BudgetItem } from '../types';

/** @example UI.BudgetBars('Anggaran per kategori').items(BUDGETS) */
export function BudgetBars(title: string) {
  let items: BudgetItem[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, items })),
    {
      items(v: BudgetItem[]) {
        items = v;
        return self;
      },
    },
  );
  return self;
}
