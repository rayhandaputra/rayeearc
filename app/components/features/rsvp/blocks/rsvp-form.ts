import { createElement } from 'react';
import { block } from '~/builder/node';
import { RsvpFormView } from '../ui/rsvp-form';

/** @example Rsvp.Form(invitation.slug).guest(guestName).can("rsvp") */
export function Form(slug: string) {
  let defaultGuestName: string | undefined;

  const self = Object.assign(
    block(() => createElement(RsvpFormView, { slug, defaultGuestName })),
    {
      guest(v?: string) {
        defaultGuestName = v;
        return self;
      },
    },
  );
  return self;
}
