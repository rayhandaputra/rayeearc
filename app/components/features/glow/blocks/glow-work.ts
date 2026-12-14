import { createElement } from 'react';
import { block, type Block } from '~/builder/node';
import {
  GlowWorkAgenda as AgendaView,
  GlowWorkBacklog as BacklogView,
  GlowWorkView,
} from '../ui/glow-work';

export function GlowWork() {
  return block(() => createElement(GlowWorkView));
}

export function GlowWorkColumns() {
  let children: Block[] = [];
  const self = Object.assign(
    block((can) =>
      createElement(
        'div',
        { className: 'grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.3fr_1fr]' },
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

export function GlowWorkAgenda() {
  return block(() => createElement(AgendaView));
}

export function GlowWorkBacklog() {
  return block(() => createElement(BacklogView));
}
