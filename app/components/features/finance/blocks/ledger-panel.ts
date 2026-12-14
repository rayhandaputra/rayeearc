import { createElement } from 'react';
import { LedgerPanel as View } from '../ui/ledger-panel';
import { block } from '~/builder/node';
import type { Transaction } from '../types';

/** @example UI.LedgerPanel().tabs(TABS).filters(FILTERS).search('Cari...').rows(TRANSACTIONS).summary('Menampilkan 1–12 dari 48', 'Total terfilter: Rp 4.250.000') */
export function LedgerPanel() {
  let tabs: string[] = [];
  let filters: string[] = [];
  let searchPlaceholder = 'Cari...';
  let rows: Transaction[] = [];
  let summary = '';
  let totalLabel = '';
  const self = Object.assign(
    block(() =>
      createElement(View, { tabs, filters, searchPlaceholder, rows, summary, totalLabel }),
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
      search(v: string) {
        searchPlaceholder = v;
        return self;
      },
      rows(v: Transaction[]) {
        rows = v;
        return self;
      },
      summary(v: string, total = '') {
        summary = v;
        totalLabel = total;
        return self;
      },
    },
  );
  return self;
}
