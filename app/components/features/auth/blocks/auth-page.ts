import { createElement } from 'react';
import { block, type Block } from '~/builder/node';

/** @example UI.AuthPage().body(AuthShowcaseSection(data.initial), AuthFormSection(data.initial)) */
export function AuthPage(_initial?: unknown) {
  let children: Block[] = [];
  const self = Object.assign(
    block((can) =>
      createElement(
        'main',
        {
          className:
            'min-h-screen bg-[var(--kn-bg)] p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4',
        },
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
