import { createElement } from 'react';
import { DeadlineList as View } from '../ui/deadline-list';
import { block } from '~/builder/node';
import type { DeadlineRow } from '../types';

/** @example UI.DeadlineList('Tenggat terdekat', '7 hari').rows(DEADLINES) */
export function DeadlineList(title: string, badge: string) {
  let rows: DeadlineRow[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, badge, rows })),
    {
      rows(v: DeadlineRow[]) {
        rows = v;
        return self;
      },
    },
  );
  return self;
}
