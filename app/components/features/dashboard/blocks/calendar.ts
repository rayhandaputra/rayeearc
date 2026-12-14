import { createElement } from 'react';
import { CalendarCard as View } from '../ui/calendar-card';
import { block } from '~/builder/node';
import type { CalendarMonth } from '~/components/shared/types';
import type { CalendarEvent } from '../types';

/** @example UI.Calendar("Kalender").month(CALENDAR_MONTH).events(CALENDAR_EVENTS) */
export function Calendar(title: string) {
  let month: CalendarMonth = { label: '', firstWeekday: 0, days: 30, today: 1 };
  let events: CalendarEvent[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, month, events })),
    {
      month(v: CalendarMonth) {
        month = v;
        return self;
      },
      events(v: CalendarEvent[]) {
        events = v;
        return self;
      },
    },
  );
  return self;
}
