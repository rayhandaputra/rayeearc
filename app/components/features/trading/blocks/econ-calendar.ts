import { createElement } from 'react';
import { EconCalendar as View } from '../ui/econ-calendar';
import { block } from '~/builder/node';
import type { EconEvent } from '../types';

/** @example UI.EconCalendar('Kalender ekonomi', 'hari ini').events(ECON_EVENTS) */
export function EconCalendar(title: string, badge: string) {
  let events: EconEvent[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, badge, events })),
    {
      events(v: EconEvent[]) {
        events = v;
        return self;
      },
    },
  );
  return self;
}
