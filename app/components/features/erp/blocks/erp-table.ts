import { createElement } from 'react';
import { block } from '~/builder/node';
import { ErpTable as View } from '../ui/erp-table';

export function ErpTable() {
  return block(() => createElement(View));
}
