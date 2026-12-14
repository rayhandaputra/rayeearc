import { createElement } from 'react';
import { PrayerTimes as View } from '../ui/prayer-times';
import { block } from '~/builder/node';
import type { PrayerTime } from '../types';

/** @example UI.PrayerTimes('Waktu sholat hari ini', 'Dihitung otomatis...').times(PRAYER_TIMES) */
export function PrayerTimes(title: string, note: string) {
  let times: PrayerTime[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, note, times })),
    {
      times(v: PrayerTime[]) {
        times = v;
        return self;
      },
    },
  );
  return self;
}
