import { createElement } from 'react';
import { block } from '~/builder/node';
import type { InvitationLoveStoryItem } from '../types';
import { LoveStoryView } from '../ui/love-story';

/** @example Inv.LoveStory(invitation.data.loveStory ?? []) */
export function LoveStory(items: InvitationLoveStoryItem[]) {
  return block(() => createElement(LoveStoryView, { items }));
}
