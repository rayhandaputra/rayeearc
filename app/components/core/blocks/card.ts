import { createElement } from 'react';
import { Card as View } from '../ui/card';
import { block, type Block } from '~/builder/node';

/** @example UI.Card("Judul").span(2).can("order.read").body(UI.Stat("Total", 10)) */
export function Card(title: string) {
  let action: Block | undefined;
  let span: 1 | 2 | 3 = 1;
  let children: Block[] = [];
  const self = Object.assign(
    block((can) =>
      createElement(
        View,
        { title, span, action: action?.build(can) },
        ...children.map((c) => c.build(can)),
      ),
    ),
    {
      action(v: Block) {
        action = v;
        return self;
      },
      span(v: 1 | 2 | 3) {
        span = v;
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
