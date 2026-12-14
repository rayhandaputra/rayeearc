import { createElement } from 'react';
import { QuickEntryBar as View } from '../ui/quick-entry-bar';
import { block } from '~/builder/node';

/** @example UI.QuickEntryBar().hint('Ketik cepat: makan siang 35rb dompet, lalu Enter').actions(['+ Pengeluaran', '+ Pemasukan', 'Transfer', 'Scan struk']) */
export function QuickEntryBar() {
  let hint = '';
  let actions: string[] = [];
  const self = Object.assign(
    block(() => createElement(View, { hint, actions })),
    {
      hint(v: string) {
        hint = v;
        return self;
      },
      actions(v: string[]) {
        actions = v;
        return self;
      },
    },
  );
  return self;
}
