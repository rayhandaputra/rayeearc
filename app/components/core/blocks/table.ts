import { createElement } from 'react';
import { DataTable } from '../ui/data-table';
import { block } from '~/builder/node';
import type { Column } from '~/builder/types';

/** @example UI.Table().columns(COLUMNS).rows(orders) */
export function Table() {
  let columns: Column[] = [];
  let rows: Record<string, unknown>[] = [];
  const self = Object.assign(
    block(() => createElement(DataTable, { columns, rows })),
    {
      columns(v: Column[]) {
        columns = v;
        return self;
      },
      rows(v: Record<string, unknown>[]) {
        rows = v;
        return self;
      },
    },
  );
  return self;
}
