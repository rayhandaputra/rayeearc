import { createElement } from 'react';
import { block } from '~/builder/node';
import type { InvitationMusicData } from '../types';
import { MusicPlayerView } from '../ui/music-player';

/** @example Inv.MusicPlayer(invitation.data.music) */
export function MusicPlayer(music?: InvitationMusicData) {
  return block(() => createElement(MusicPlayerView, { music }));
}
