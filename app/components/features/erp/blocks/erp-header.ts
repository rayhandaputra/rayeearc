import { createElement } from 'react';
import { block } from '~/builder/node';
import { ErpHeaderView } from '../ui/erp-header';

export function ErpHeader(title: string) {
  return block(() => createElement(ErpHeaderView, { title }));
}
