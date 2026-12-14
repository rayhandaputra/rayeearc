import { createElement } from 'react';
import { block, type Block } from '~/builder/node';
import type { ErpInitialPayload } from '../types';
import { ErpPageView } from '../ui/erp-page';

export function ErpPage(initial: ErpInitialPayload) {
  let header: Block[] = [];
  let body: Block[] = [];
  const self = Object.assign(
    block((can) =>
      createElement(ErpPageView, {
        initial,
        header: header.map((b) => b.build(can)),
        body: body.map((b) => b.build(can)),
      }),
    ),
    {
      header(...v: Block[]) {
        header = v;
        return self;
      },
      body(...v: Block[]) {
        body = v;
        return self;
      },
    },
  );
  return self;
}
