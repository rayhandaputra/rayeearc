import { createElement } from 'react';
import { PageToolbar as View } from '../ui/page-toolbar';
import { block } from '~/builder/node';

/** @example UI.PageToolbar('Kamis, 3 Des 2026', 'Semua proyek').views(VIEWS).backTo('/') */
export function PageToolbar(...labels: string[]) {
  let views: string[] = [];
  let backTo: string | undefined;
  const self = Object.assign(
    block(() => createElement(View, { labels, views, backTo })),
    {
      views(v: string[]) {
        views = v;
        return self;
      },
      backTo(v: string) {
        backTo = v;
        return self;
      },
    },
  );
  return self;
}
