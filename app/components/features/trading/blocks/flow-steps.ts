import { createElement } from 'react';
import { FlowSteps as View } from '../ui/flow-steps';
import { block } from '~/builder/node';
import type { FlowStep } from '../types';

/** @example UI.FlowSteps().steps(FLOW_STEPS) */
export function FlowSteps() {
  let steps: FlowStep[] = [];
  const self = Object.assign(
    block(() => createElement(View, { steps })),
    {
      steps(v: FlowStep[]) {
        steps = v;
        return self;
      },
    },
  );
  return self;
}
