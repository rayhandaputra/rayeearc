import { createElement } from 'react';
import { WatchlistPanel as View } from '../ui/watchlist-panel';
import { block } from '~/builder/node';
import type { WatchlistItem } from '../types';

/** @example UI.WatchlistPanel().tabs(TABS).filters(FILTERS).sort('Skor tertinggi').search('Cari...').add('+ Instrumen').items(WATCHLIST).footer('Menampilkan 1–10 dari 42 instrumen', 'Kirim terpilih ke BIAS harian') */
export function WatchlistPanel() {
  let tabs: string[] = [];
  let filters: string[] = [];
  let sortLabel = '';
  let searchPlaceholder = 'Cari...';
  let addLabel = '';
  let items: WatchlistItem[] = [];
  let footerLabel = '';
  let submitLabel = '';
  const self = Object.assign(
    block(() =>
      createElement(View, {
        tabs,
        filters,
        sortLabel,
        searchPlaceholder,
        addLabel,
        items,
        footerLabel,
        submitLabel,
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
      items(v: WatchlistItem[]) {
        items = v;
        return self;
      },
      footer(label: string, submit: string) {
        footerLabel = label;
        submitLabel = submit;
        return self;
      },
    },
  );
  return self;
}
