import { createElement } from 'react';
import { DomainCard as View } from '../ui/domain-card';
import { block } from '~/builder/node';
import type { BiasEntry, DomainItem, TaskItem } from '../types';

/** @example UI.DomainCard().registry(DOMAINS).items(BIAS_ITEMS).tasks(KANTOR_TASKS) */
export function DomainCard() {
  let registry: DomainItem[] = [];
  let items: BiasEntry[] = [];
  let tasks: TaskItem[] = [];
  const self = Object.assign(
    block(() => createElement(View, { registry, items, tasks })),
    {
      registry(v: DomainItem[]) {
        registry = v;
        return self;
      },
      items(v: BiasEntry[]) {
        items = v;
        return self;
      },
      tasks(v: TaskItem[]) {
        tasks = v;
        return self;
      },
    },
  );
  return self;
}
