import { createElement } from 'react';
import { IrisGauge as View } from '../ui/iris-gauge';
import { block } from '~/builder/node';
import type { IrisSegment } from '../types';

/** @example UI.IrisGauge("7.88 B", "Total Net Assets").segments(SEGMENTS) */
export function IrisGauge(value: string, subtitle: string) {
  let segments: IrisSegment[] = [];
  const self = Object.assign(
    block(() => createElement(View, { value, subtitle, segments })),
    {
      segments(v: IrisSegment[]) {
        segments = v;
        return self;
      },
    },
  );
  return self;
}
