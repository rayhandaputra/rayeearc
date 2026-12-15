import { createElement } from 'react';
import { block } from '~/builder/node';
import { CountdownView } from '../ui/countdown';

/** @example Inv.Countdown("2027-02-14T08:00:00").label("Menuju Akad").can("countdown") */
export function Countdown(targetDate: string) {
  let label: string | undefined;

  const self = Object.assign(
    block(() => createElement(CountdownView, { targetDate, label })),
    {
      label(v: string) {
        label = v;
        return self;
      },
    },
  );
  return self;
}
