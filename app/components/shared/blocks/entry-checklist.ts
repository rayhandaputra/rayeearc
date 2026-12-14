import { createElement } from 'react';
import { EntryChecklist as View } from '../ui/entry-checklist';
import { block } from '~/builder/node';
import type { ChecklistRow } from '~/components/shared/types';

/** @example UI.EntryChecklist('Checklist sebelum entry').items(CHECKLIST).task('Judul tugas').add('+ Tambah langkah') */
export function EntryChecklist(title: string) {
  let items: ChecklistRow[] = [];
  let subtitle: string | undefined;
  let addLabel: string | undefined;
  const self = Object.assign(
    block(() => createElement(View, { title, subtitle, items, addLabel })),
    {
      items(v: ChecklistRow[]) {
        items = v;
        return self;
      },
      task(v: string) {
        subtitle = v;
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
