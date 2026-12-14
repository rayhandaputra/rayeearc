import { createElement } from 'react';
import { FormModal as View } from '../ui/form-modal';
import { block } from '~/builder/node';
import type { Field } from '~/builder/types';

/** @example UI.FormModal("Tambah").intent("order-create").fields(FIELDS) */
export function FormModal(label: string) {
  let intent = '';
  let fields: Field[] = [];
  const self = Object.assign(
    block(() => createElement(View, { label, intent, fields })),
    {
      intent(v: string) {
        intent = v;
        return self;
      },
      fields(v: Field[]) {
        fields = v;
        return self;
      },
    },
  );
  return self;
}
