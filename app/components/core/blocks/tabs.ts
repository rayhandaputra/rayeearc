import { createElement } from 'react';
import { Tabs as View } from '../ui/tabs';
import { block } from '~/builder/node';

/** @example UI.Tabs(["info", "riwayat"], data.item) */
export function Tabs(tabs: string[], _data?: unknown) {
  return block(() => createElement(View, { tabs }));
}
