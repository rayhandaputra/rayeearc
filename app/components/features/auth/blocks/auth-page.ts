import { createElement } from 'react';
import { block, type Block } from '~/builder/node';
import { AuthPageView } from '../ui/auth-page';

/** @example UI.AuthPage().body(AuthShowcaseSection(data.initial), AuthFormSection(data.initial)) */
export function AuthPage(_initial?: unknown) {
  let children: Block[] = [];
  const self = Object.assign(
    block((can) =>
      createElement(
        AuthPageView,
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
