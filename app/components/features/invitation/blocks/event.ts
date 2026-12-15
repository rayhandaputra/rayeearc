import { createElement } from 'react';
import { block } from '~/builder/node';
import type { EventVariant, InvitationEventItem } from '../types';
import { EventView } from '../ui/event';

/** @example Inv.Event(invitation.data.events).variant("cards") */
export function Event(events: InvitationEventItem[]) {
  let variant: EventVariant = 'cards';

  const self = Object.assign(
    block(() => createElement(EventView, { events, variant })),
    {
      variant(v: EventVariant) {
        variant = v;
        return self;
      },
    },
  );
  return self;
}
