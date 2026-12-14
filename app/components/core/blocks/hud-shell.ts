import { createElement } from 'react';
import { HudShell as View } from '../ui/hud-shell';
import { block, type Block } from '~/builder/node';

/** @example UI.HudShell().main(HeaderRow, Iris).rail(Interactions, Bars).stageScroll(true) */
export function HudShell() {
  let mainBlocks: Block[] = [];
  let railBlocks: Block[] = [];
  let stageScroll = false;
  const self = Object.assign(
    block((can) =>
      createElement(View, {
        main: mainBlocks.map((b, i) => createElement('div', { key: i }, b.build(can))),
        rail: railBlocks.map((b, i) => createElement('div', { key: i }, b.build(can))),
        stageScroll,
      }),
    ),
    {
      main(...v: Block[]) {
        mainBlocks = v;
        return self;
      },
      rail(...v: Block[]) {
        railBlocks = v;
        return self;
      },
      stageScroll(v: boolean) {
        stageScroll = v;
        return self;
      },
    },
  );
  return self;
}
