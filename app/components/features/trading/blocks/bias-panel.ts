import { createElement } from 'react';
import { BiasPanel as View } from '../ui/bias-panel';
import { block } from '~/builder/node';

/** @example UI.BiasPanel('BIAS hari ini', 'Instrumen C').directions(['Bullish', 'Bearish', 'Netral']).reason('Alasan', 'Struktur, level, konteks news').fields(FIELDS).confidence('Keyakinan').action('Simpan BIAS').footnote('Catatan analisis pribadi, bukan sinyal.') */
export function BiasPanel(title: string, instrument: string) {
  let directions: string[] = [];
  let reasonLabel = '';
  let reasonPlaceholder = '';
  let fields: { label: string; placeholder: string }[] = [];
  let confidenceLabel = '';
  let actionLabel = '';
  let footnote = '';
  const self = Object.assign(
    block(() =>
      createElement(View, {
        title,
        instrument,
        directions,
        reasonLabel,
        reasonPlaceholder,
        fields,
        confidenceLabel,
        actionLabel,
        footnote,
      }),
    ),
    {
      directions(v: string[]) {
        directions = v;
        return self;
      },
      reason(label: string, placeholder: string) {
        reasonLabel = label;
        reasonPlaceholder = placeholder;
        return self;
      },
      fields(v: { label: string; placeholder: string }[]) {
        fields = v;
        return self;
      },
      confidence(v: string) {
        confidenceLabel = v;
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
