import { createElement } from 'react';
import { DataPanel as View } from '../ui/data-panel';
import { block } from '~/builder/node';
import type { Column } from '~/builder/types';

/** @example UI.DataPanel("Summary description").columns(COLUMNS).rows(funds).search("Search for funds") */
export function DataPanel(title: string) {
  let columns: Column[] = [];
  let rows: Record<string, unknown>[] = [];
  let searchPlaceholder = 'Search...';
  const self = Object.assign(
    block(() => createElement(View, { title, columns, rows, searchPlaceholder })),
    {
      columns(v: Column[]) {
        columns = v;
        return self;
      },
      rows(v: Record<string, unknown>[]) {
        rows = v;
        return self;
      },
      search(v: string) {
        searchPlaceholder = v;
        return self;
      },
    },
  );
  return self;
}
