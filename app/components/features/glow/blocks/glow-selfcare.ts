import { Fragment, createElement } from 'react';
import { block } from '~/builder/node';
import { GlowSelfCareAddButton, GlowSelfCareView } from '../ui/glow-selfcare';

/** @example UI.GlowSelfCare() — konten tab Self-care */
export function GlowSelfCare() {
  return block(() =>
    createElement(
      Fragment,
      null,
      createElement(GlowSelfCareView),
      createElement(GlowSelfCareAddButton),
    ),
  );
}
