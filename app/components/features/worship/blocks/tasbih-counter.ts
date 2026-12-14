import { createElement } from 'react';
import { TasbihCounter as View } from '../ui/tasbih-counter';
import { block } from '~/builder/node';

/** @example UI.TasbihCounter('Tasbih', 'Sholawat').targetNote('target 100 · hari ini 33').chips(['Subhanallah', 'Alhamdulillah', 'Allahu akbar']) */
export function TasbihCounter(title: string, preset: string) {
  let targetNote = '';
  let chips: string[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, preset, targetNote, chips })),
    {
      targetNote(v: string) {
        targetNote = v;
        return self;
      },
      chips(v: string[]) {
        chips = v;
        return self;
      },
    },
  );
  return self;
}
