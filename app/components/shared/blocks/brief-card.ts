import { createElement } from 'react';
import { BriefCard as View } from '../ui/brief-card';
import { block } from '~/builder/node';
import type { BriefMetric } from '~/components/shared/types';

/** @example UI.BriefCard("Brief hari ini").metrics(BRIEF_METRICS).suggestion("Mulai sesi fokus ke-4...").to("/") */
export function BriefCard(title: string) {
  let metrics: BriefMetric[] = [];
  let suggestion = '';
  let to = '/';
  const self = Object.assign(
    block(() => createElement(View, { title, metrics, suggestion, to })),
    {
      metrics(v: BriefMetric[]) {
        metrics = v;
        return self;
      },
      suggestion(v: string) {
        suggestion = v;
        return self;
      },
      to(v: string) {
        to = v;
        return self;
      },
    },
  );
  return self;
}
