import { createElement } from 'react';
import { block } from '~/builder/node';
import type { GiftVariant, InvitationGiftAccount } from '../types';
import { GiftView } from '../ui/gift';

/** @example Inv.Gift(invitation.data.gifts ?? []).qris(invitation.data.qris).variant("royal").can("gift") */
export function Gift(gifts: InvitationGiftAccount[] = []) {
  let qris: string | undefined;
  let giftAddress: string | undefined;
  let variant: GiftVariant = 'list';

  const self = Object.assign(
    block(() => createElement(GiftView, { gifts, qris, giftAddress, variant })),
    {
      qris(v?: string) {
        qris = v;
        return self;
      },
      address(v?: string) {
        giftAddress = v;
        return self;
      },
      variant(v: GiftVariant) {
        variant = v;
        return self;
      },
    },
  );
  return self;
}
