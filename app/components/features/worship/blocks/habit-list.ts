import { createElement } from 'react';
import { HabitList as View } from '../ui/habit-list';
import { block } from '~/builder/node';
import type { HabitRow } from '../types';

/** @example UI.HabitList('Habit islami hari ini').rows(HABITS).add('+ Tambah habit') */
export function HabitList(title: string) {
  let rows: HabitRow[] = [];
  let addLabel: string | undefined;
  const self = Object.assign(
    block(() => createElement(View, { title, rows, addLabel })),
    {
      rows(v: HabitRow[]) {
        rows = v;
        return self;
      },
      add(v: string) {
        addLabel = v;
        return self;
      },
    },
  );
  return self;
}
