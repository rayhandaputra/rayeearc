import { createElement } from 'react';
import { block } from '~/builder/node';
import { BrainWorkspaceView } from '../../brain/BrainWorkspaceView';

/** @example UI.GlowBrain() — konten tab Brain */
export function GlowBrain() {
  return block(() => createElement(BrainWorkspaceView));
}
