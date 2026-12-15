import { createElement } from 'react';
import { block } from '~/builder/node';
import type { InvitationCopyData, InvitationCoupleData } from '../types';
import { FooterView } from '../ui/footer';

/** @example Inv.Footer(invitation.data.copy, invitation.data.couple) */
export function Footer(copy?: InvitationCopyData, couple?: InvitationCoupleData) {
  return block(() => createElement(FooterView, { copy, couple }));
}
