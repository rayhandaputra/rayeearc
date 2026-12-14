import { createElement } from 'react';
import { block, type Block } from '~/builder/node';

/** @example UI.LandingPage().body(LandingNavbar(), LandingHero(), LandingFooter()) */
export function LandingPage(_initial?: unknown) {
  let children: Block[] = [];
  const self = Object.assign(
    block((can) =>
      createElement(
        'div',
        { className: 'min-h-screen bg-[var(--landing-bg)] text-[var(--landing-text)] antialiased' },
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
