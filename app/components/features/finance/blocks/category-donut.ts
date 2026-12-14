import { createElement } from 'react';
import { CategoryDonut as View } from '../ui/category-donut';
import { block } from '~/builder/node';
import type { CategorySlice, TopSpend } from '../types';

/** @example UI.CategoryDonut('Per kategori').slices(CATEGORY_SLICES).center('Sisa', 'Rp 2,4 jt').top(TOP_SPENDS) */
export function CategoryDonut(title: string) {
  let slices: CategorySlice[] = [];
  let centerLabel = '';
  let centerValue = '';
  let topSpends: TopSpend[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, slices, centerLabel, centerValue, topSpends })),
    {
      slices(v: CategorySlice[]) {
        slices = v;
        return self;
      },
      center(label: string, value: string) {
        centerLabel = label;
        centerValue = value;
        return self;
      },
      top(v: TopSpend[]) {
        topSpends = v;
        return self;
      },
    },
  );
  return self;
}
