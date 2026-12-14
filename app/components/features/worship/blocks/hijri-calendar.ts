import { createElement } from 'react';
import { HijriCalendar as View } from '../ui/hijri-calendar';
import { block } from '~/builder/node';
import type { HijriEvent } from '../types';

/** @example UI.HijriCalendar('Kalender hijriah', 'terdekat').events(HIJRI_EVENTS) */
export function HijriCalendar(title: string, badge: string) {
  let events: HijriEvent[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, badge, events })),
    {
      events(v: HijriEvent[]) {
        events = v;
        return self;
      },
    },
  );
  return self;
}
