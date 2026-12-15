import { createElement } from 'react';
import { block } from '~/builder/node';
import type { CoverVariant, InvitationCoverData } from '../types';
import { CoverView } from '../ui/cover';

/** @example Inv.Cover(invitation.data.cover).guest(guestName).couple("Anisa & Fajar").variant("envelope") */
export function Cover(cover: InvitationCoverData) {
  let guestName = 'Tamu Undangan';
  let coupleNames: string | undefined;
  let variant: CoverVariant = 'envelope';

  const self = Object.assign(
    block(() => createElement(CoverView, { cover, guestName, coupleNames, variant })),
    {
      guest(v: string) {
        guestName = v;
        return self;
      },
      couple(v: string) {
        coupleNames = v;
        return self;
      },
      variant(v: CoverVariant) {
        variant = v;
        return self;
      },
    },
  );
  return self;
}
