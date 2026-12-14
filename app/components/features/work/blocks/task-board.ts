import { createElement } from 'react';
import { TaskBoard as View } from '../ui/task-board';
import { block } from '~/builder/node';
import type { TaskRow } from '../types';

/** @example UI.TaskBoard().tabs(TABS).filters(FILTERS).sort('Tenggat').search('Cari...').add('+ Tugas').rows(TASKS).footer('12 tugas · 2 dipilih', ['Ubah status', 'Pindah ke besok']) */
export function TaskBoard() {
  let tabs: string[] = [];
  let filters: string[] = [];
  let sortLabel = '';
  let searchPlaceholder = 'Cari...';
  let addLabel = '';
  let rows: TaskRow[] = [];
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
      rows(v: TaskRow[]) {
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
