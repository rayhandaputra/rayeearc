import { block } from '~/builder/node';
import { createElement } from 'react';
import { StatusBar as View } from '../ui/status-bar';

/** @example UI.StatusBar("draft") */
export function StatusBar(status: string) {
  return block(() => createElement(View, { status }));
}
