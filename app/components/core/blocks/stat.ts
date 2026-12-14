import { createElement } from 'react';
import { Stat as View } from '../ui/stat';
import { block } from '~/builder/node';

/** @example UI.Stat("Total", orders.length) */
export function Stat(label: string, value: string | number) {
  return block(() => createElement(View, { label, value }));
}
