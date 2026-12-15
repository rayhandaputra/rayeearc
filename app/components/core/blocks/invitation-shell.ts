import { createElement } from 'react';
import { InvitationShell as View } from '../ui/invitation-shell';
import { block, type Block } from '~/builder/node';
import type { InvitationThemeTokens } from '~/builder/types';

/** @example Core.InvitationShell(invitation.theme).body(Inv.Cover(cover), Inv.Hero(couple)) */
export function InvitationShell(theme?: Partial<InvitationThemeTokens>) {
  let frameWidth: 'sm' | 'md' = 'sm';
  let children: Block[] = [];
  const self = Object.assign(
    block((can) =>
      createElement(
        View,
        { theme, frameWidth },
        ...children.map((c) => c.build(can)),
      ),
    ),
    {
      frame(v: 'sm' | 'md') {
        frameWidth = v;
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
