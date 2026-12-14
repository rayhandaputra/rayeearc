import { createElement } from 'react';
import { CashflowChart as View } from '../ui/cashflow-chart';
import { block } from '~/builder/node';
import type { WeekFlow } from '../types';

/** @example UI.CashflowChart('Arus kas per minggu').weeks(WEEK_FLOWS) */
export function CashflowChart(title: string) {
  let weeks: WeekFlow[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, weeks })),
    {
      weeks(v: WeekFlow[]) {
        weeks = v;
        return self;
      },
    },
  );
  return self;
}
