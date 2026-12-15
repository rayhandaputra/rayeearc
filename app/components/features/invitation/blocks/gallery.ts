import { createElement } from 'react';
import { block } from '~/builder/node';
import type { InvitationGalleryItem } from '../types';
import { GalleryView } from '../ui/gallery';

/** @example Inv.Gallery(invitation.data.gallery) */
export function Gallery(items: InvitationGalleryItem[]) {
  return block(() => createElement(GalleryView, { items }));
}
