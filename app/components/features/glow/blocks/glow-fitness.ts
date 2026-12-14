import { Fragment, createElement } from 'react';
import { block } from '~/builder/node';
import { GlowFitnessAddButton, GlowFitnessView } from '../ui/glow-fitness';

/** @example UI.GlowFitness() — konten tab Fitness */
export function GlowFitness() {
  return block(() =>
    createElement(
      Fragment,
      null,
      createElement(GlowFitnessView),
      createElement(GlowFitnessAddButton),
    ),
  );
}
