import { createElement } from 'react';
import { block, type Block } from '~/builder/node';

/** @example UI.GlowColumns().body(GlowSchedule(), GlowTrackers(), UI.GlowStack().body(...)) */
export function GlowColumns() {
  let children: Block[] = [];
  const self = Object.assign(
    block((can) =>
      createElement(
        'section',
        { className: 'grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.15fr_1fr_0.95fr]' },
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
