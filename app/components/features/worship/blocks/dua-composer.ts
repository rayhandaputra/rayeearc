import { createElement } from 'react';
import { DuaComposer as View } from '../ui/dua-composer';
import { block } from '~/builder/node';

/** @example UI.DuaComposer('Tulis dan simpan doa', 'Doa memohon ilmu').fields(COMPOSER_FIELDS).checks(['Sudah hafal', 'Ingatkan']).action('Simpan doa').footnote('Salin teks dari sumber yang bisa dirujuk.') */
export function DuaComposer(title: string, aside: string) {
  let fields: { label: string; placeholder: string; rows?: number }[] = [];
  let checks: string[] = [];
  let actionLabel = '';
  let footnote = '';
  const self = Object.assign(
    block(() => createElement(View, { title, aside, fields, checks, actionLabel, footnote })),
    {
      fields(v: { label: string; placeholder: string; rows?: number }[]) {
        fields = v;
        return self;
      },
      checks(v: string[]) {
        checks = v;
        return self;
      },
      action(v: string) {
        actionLabel = v;
        return self;
      },
      footnote(v: string) {
        footnote = v;
        return self;
      },
    },
  );
  return self;
}
