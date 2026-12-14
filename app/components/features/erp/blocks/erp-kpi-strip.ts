import { createElement } from 'react';
import { block } from '~/builder/node';
import { ErpKpiStripView } from '../ui/erp-kpi-strip';

export function ErpKpiStrip() {
  return block(() => createElement(ErpKpiStripView));
}
