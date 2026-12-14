import { createElement } from 'react';
import { ProgressList as View } from '../ui/progress-list';
import { block } from '~/builder/node';
import type { ProgressRow } from '~/components/core/types';

/** @example UI.ProgressList('Tilawah dan hafalan').rows(PROGRESS).footnote('Murojaah jatuh tempo: 2 setoran').action('Mulai') */
export function ProgressList(title: string) {
  let rows: ProgressRow[] = [];
  let footnote: string | undefined;
  let actionLabel: string | undefined;
  const self = Object.assign(
    block(() => createElement(View, { title, rows, footnote, actionLabel })),
    {
      rows(v: ProgressRow[]) {
        rows = v;
        return self;
      },
      footnote(v: string) {
        footnote = v;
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
