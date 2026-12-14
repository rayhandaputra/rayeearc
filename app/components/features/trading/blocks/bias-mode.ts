import { createElement } from 'react';
import { BiasModeSwitch as View } from '../ui/bias-mode-switch';
import { block } from '~/builder/node';

/** @example UI.BiasMode().domains(["Trading"]) */
export function BiasMode() {
  let domains: string[] = [];
  const self = Object.assign(
    block(() => createElement(View, { domains })),
    {
      domains(v: string[]) {
        domains = v;
        return self;
      },
    },
  );
  return self;
}
