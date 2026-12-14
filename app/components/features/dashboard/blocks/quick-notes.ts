import { createElement } from 'react';
import { QuickNotesCard as View } from '../ui/quick-notes-card';
import { block } from '~/builder/node';
import type { QuickNote } from '../types';

/** @example UI.QuickNotes("Catatan cepat").notes(QUICK_NOTES) */
export function QuickNotes(title: string) {
  let notes: QuickNote[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, notes })),
    {
      notes(v: QuickNote[]) {
        notes = v;
        return self;
      },
    },
  );
  return self;
}
