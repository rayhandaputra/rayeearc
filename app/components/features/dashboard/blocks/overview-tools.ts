import { createElement } from 'react';
import { OverviewTools as View } from '../ui/overview-tools';
import { block, type Block } from '~/builder/node';

/** @example UI.OverviewTools().body(UI.Pomodoro("Sesi fokus"), UI.QuickNotes("Catatan cepat").notes(QUICK_NOTES)) */
export function OverviewTools() {
  let children: Block[] = [];
  const self = Object.assign(
    block((can) => createElement(View, {}, ...children.map((c) => c.build(can)))),
    {
      body(...v: Block[]) {
        children = v;
        return self;
      },
    },
  );
  return self;
}
