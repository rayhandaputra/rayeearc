import { createElement } from 'react';
import { ProjectProgress as View } from '../ui/project-progress';
import { block } from '~/builder/node';
import type { ProjectRow } from '../types';

/** @example UI.ProjectProgress('Proyek berjalan').rows(PROJECTS) */
export function ProjectProgress(title: string) {
  let rows: ProjectRow[] = [];
  const self = Object.assign(
    block(() => createElement(View, { title, rows })),
    {
      rows(v: ProjectRow[]) {
        rows = v;
        return self;
      },
    },
  );
  return self;
}
