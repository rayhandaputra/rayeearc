import { createElement } from 'react';
import { DuaLibrary as View } from '../ui/dua-library';
import { block } from '~/builder/node';
import type { DuaRow } from '../types';

/** @example UI.DuaLibrary().tabs(TABS).filters(FILTERS).sort('Terbaru').search('Cari...').add('+ Doa').rows(DUAS).footer('24 doa · 3 favorit', ['Mode hafalan', 'Ekspor']) */
export function DuaLibrary() {
  let tabs: string[] = [];
  let filters: string[] = [];
  let sortLabel = '';
  let searchPlaceholder = 'Cari...';
  let addLabel = '';
  let rows: DuaRow[] = [];
  let footerLabel = '';
  let actions: string[] = [];
  const self = Object.assign(
    block(() =>
      createElement(View, {
        tabs,
        filters,
        sortLabel,
        searchPlaceholder,
        addLabel,
        rows,
        footerLabel,
        actions,
      }),
    ),
    {
      tabs(v: string[]) {
        tabs = v;
        return self;
      },
      filters(v: string[]) {
        filters = v;
        return self;
      },
      sort(v: string) {
        sortLabel = v;
        return self;
      },
      search(v: string) {
        searchPlaceholder = v;
        return self;
      },
      add(v: string) {
        addLabel = v;
        return self;
      },
      rows(v: DuaRow[]) {
        rows = v;
        return self;
      },
      footer(label: string, v: string[]) {
        footerLabel = label;
        actions = v;
        return self;
      },
    },
  );
  return self;
}
