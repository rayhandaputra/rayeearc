import { createElement } from 'react';
import { block } from '~/builder/node';
import type { WishEntry } from '../types';
import { WishesBoardView } from '../ui/wishes-board';

/** @example Wishes.Board(invitation.slug).initial(wishes).guest(guestName).can("wishes") */
export function Board(slug: string) {
  let initialWishes: WishEntry[] = [];
  let defaultGuestName: string | undefined;

  const self = Object.assign(
    block(() =>
      createElement(WishesBoardView, { slug, initialWishes, defaultGuestName }),
    ),
    {
      initial(v: WishEntry[]) {
        initialWishes = v;
        return self;
      },
      guest(v?: string) {
        defaultGuestName = v;
        return self;
      },
    },
  );
  return self;
}
