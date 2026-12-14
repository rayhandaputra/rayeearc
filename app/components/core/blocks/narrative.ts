import { createElement } from 'react';
import { Narrative as View } from '../ui/narrative';
import { block, type Block } from '~/builder/node';

/** @example UI.Narrative("Berikutnya Maghrib pukul 18.04.").stamp("Selasa, 1 Des 2026 · 17:54 WIB").heading("Selamat sore.").footnote("Angka hanya contoh.").action(UI.BiasMode()) */
export function Narrative(text: string) {
  let stamp = '';
  let heading = '';
  let footnote = '';
  let action: Block | undefined;
  const self = Object.assign(
    block((can) =>
      createElement(View, {
        text,
        stamp,
        heading,
        footnote,
        action: action?.build(can),
      }),
    ),
    {
      stamp(v: string) { stamp = v; return self; },
      heading(v: string) { heading = v; return self; },
      footnote(v: string) { footnote = v; return self; },
      action(v: Block) { action = v; return self; },
    },
  );
  return self;
}
