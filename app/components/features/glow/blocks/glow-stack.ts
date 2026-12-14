import { createElement } from 'react';
import { block, type Block } from '~/builder/node';
import { GlowStackView } from '../ui/glow-right-cards';

export function GlowStack() {
  let children: Block[] = [];
  const self = Object.assign(
    block((can) =>
      createElement(
        GlowStackView,
        null,
        ...children.map((c) => c.build(can)),
      ),
    ),
    {
      body(...v: Block[]) {
        children = v;
        return self;
      },
    },
  );
  return self;
}
