import { createElement } from 'react';
import { Form as View } from '../ui/form';
import { block } from '~/builder/node';

/** @example UI.Form(["name:text", "status:select"], data.item) */
export function Form(fields: string[], initial?: unknown) {
  return block(() => createElement(View, { fields, initial }));
}
