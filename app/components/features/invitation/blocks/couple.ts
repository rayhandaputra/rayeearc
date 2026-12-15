import { createElement } from 'react';
import { block } from '~/builder/node';
import type { CoupleVariant, InvitationCoupleData } from '../types';
import { CoupleView } from '../ui/couple';

/** @example Inv.Couple(invitation.data.couple).opening(copy?.opening).variant("stacked") */
export function Couple(couple: InvitationCoupleData) {
  let opening: string | undefined;
  let variant: CoupleVariant = 'stacked';

  const self = Object.assign(
    block(() => createElement(CoupleView, { couple, opening, variant })),
    {
      opening(v?: string) {
        opening = v;
        return self;
      },
      variant(v: CoupleVariant) {
        variant = v;
        return self;
      },
    },
  );
  return self;
}
