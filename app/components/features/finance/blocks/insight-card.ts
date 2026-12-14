import { createElement } from 'react';
import { InsightCard as View } from '../ui/insight-card';
import { block } from '~/builder/node';

/** @example UI.InsightCard('Insight bulan ini').body('Dua atau tiga kalimat ringkas.').chips(['Ringkas bulan ini', 'Kenapa boros?']) */
export function InsightCard(title: string) {
  let body = '';
  let chips: string[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, body, chips })),
    {
      body(v: string) {
        body = v;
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
