import { createElement } from 'react';
import { ReminderFeed as View } from '../ui/reminder-feed';
import { block } from '~/builder/node';
import type { ReminderGroup } from '../types';

/** @example UI.ReminderFeed("Hari Ini").groups(reminders).search("Cari tool...") */
export function ReminderFeed(title: string) {
  let groups: ReminderGroup[] = [];
  let searchPlaceholder = 'Cari reminder / tool...';
  const self = Object.assign(
    block(() => createElement(View, { title, groups, searchPlaceholder })),
    {
      groups(v: ReminderGroup[]) {
        groups = v;
        return self;
      },
      search(v: string) {
        searchPlaceholder = v;
        return self;
      },
    },
  );
  return self;
}
