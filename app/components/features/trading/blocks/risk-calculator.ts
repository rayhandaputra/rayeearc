import { createElement } from 'react';
import { RiskCalculator as View } from '../ui/risk-calculator';
import { block } from '~/builder/node';

/** @example UI.RiskCalculator('Kalkulator risiko').fields(RISK_FIELDS).result('Ukuran posisi', '0,50 lot').footnote('Risiko Rp 100.000 · target Rp 200.000') */
export function RiskCalculator(title: string) {
  let fields: { label: string; placeholder: string }[] = [];
  let resultLabel = '';
  let resultValue = '';
  let footnote = '';
  const self = Object.assign(
    block(() => createElement(View, { title, fields, resultLabel, resultValue, footnote })),
    {
      fields(v: { label: string; placeholder: string }[]) {
        fields = v;
        return self;
      },
      result(label: string, value: string) {
        resultLabel = label;
        resultValue = value;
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
