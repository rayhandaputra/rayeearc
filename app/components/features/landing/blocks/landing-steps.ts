import { createElement } from 'react';
import { block } from '~/builder/node';
import { LandingSteps } from '../ui/landing-steps';
import type { LandingStep } from '../types';

export function LandingStepsBlock(props: {
  eyebrow: string;
  title: string;
  steps: LandingStep[];
}) {
  return block(() => createElement(LandingSteps, props));
}
