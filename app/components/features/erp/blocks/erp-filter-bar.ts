import { createElement } from 'react';
import { block } from '~/builder/node';
import { ErpFilterBarView } from '../ui/erp-filter-bar';

export function ErpFilterBar() {
  return block(() => createElement(ErpFilterBarView));
}
