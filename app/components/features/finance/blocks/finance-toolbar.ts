import { createElement } from 'react';
import { FinanceToolbar as View } from '../ui/finance-toolbar';
import { block } from '~/builder/node';

/** @example UI.FinanceToolbar('Desember 2026', 'Semua akun', '/') */
export function FinanceToolbar(month: string, account: string, backTo?: string) {
  return block(() => createElement(View, { month, account, backTo }));
}
