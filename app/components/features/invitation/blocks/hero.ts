import { createElement } from 'react';
import { block } from '~/builder/node';
import type { HeroVariant, InvitationCoupleData } from '../types';
import { HeroView } from '../ui/hero';

/** @example Inv.Hero(invitation.data.couple).date("2027-02-14").variant("classic") */
export function Hero(couple: InvitationCoupleData) {
  let date: string | undefined;
  let tagline: string | undefined;
  let quote: string | undefined;
  let coverImage: string | undefined;
  let variant: HeroVariant = 'classic';

  const self = Object.assign(
    block(() =>
      createElement(HeroView, { couple, date, tagline, quote, coverImage, variant }),
    ),
    {
      date(v?: string) {
        date = v;
        return self;
      },
      tagline(v?: string) {
        tagline = v;
        return self;
      },
      quote(v?: string) {
        quote = v;
        return self;
      },
      image(v?: string) {
        coverImage = v;
        return self;
      },
      variant(v: HeroVariant) {
        variant = v;
        return self;
      },
    },
  );
  return self;
}
