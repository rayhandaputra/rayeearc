import { createElement } from 'react';
import { Grid as View } from '../ui/grid';
import { block, type Block } from '~/builder/node';

/** @example UI.Grid(2).body(UI.Card("A"), UI.Card("B")) */
export function Grid(cols: 1 | 2 | 3) {
  let children: Block[] = [];
  const self = Object.assign(
    block((can) => createElement(View, { cols }, ...children.map((c) => c.build(can)))),
    {
      body(...v: Block[]) {
        children = v;
        return self;
      },
    },
  );
  return self;
}
