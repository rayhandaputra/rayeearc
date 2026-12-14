import { createElement } from 'react';
import { block } from '~/builder/node';
import type { ErpInitialPayload } from '../types';
import { ErpShellView } from '../ui/erp-shell';

export function ErpShell(initial: ErpInitialPayload) {
  return block(() => createElement(ErpShellView, { initial }));
}
