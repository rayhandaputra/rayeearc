import { createElement } from 'react';
import { Layout as View } from '../ui/layout';
import { block, type Block } from '~/builder/node';
import type { Crumb } from '~/builder/types';

/** @example UI.Layout("Judul").breadcrumb(BREADCRUMB).body(UI.Card("Isi")) */
export function Layout(title: string) {
  let breadcrumb: Crumb[] = [];
  let children: Block[] = [];
  const self = Object.assign(
    block((can) => createElement(View, { title, breadcrumb }, ...children.map((c) => c.build(can)))),
    {
      breadcrumb(v: Crumb[]) {
        breadcrumb = v;
        return self;
      },
      body(...v: Block[]) {
        children = v;
        return self;
      },
    },
  );
  return self;
}
