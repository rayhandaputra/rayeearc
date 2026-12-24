import { createElement } from 'react';
import { block, type Block } from '~/builder/node';
import {
  GlowNotebookPage as PageView,
  GlowNotebookPages as PagesView,
  GlowNotebookPaper as PaperView,
  GlowNotebookProgressBar as ProgressBarView,
  GlowNotebookToolbar as ToolbarView,
  GlowNotebookView,
} from '../ui/glow-notebook';

export function GlowNotebook() {
  return block(() => createElement(GlowNotebookView));
}

export function GlowNotebookPage() {
  let sidebar: Block[] = [];
  let main: Block[] = [];
  const self = Object.assign(
    block((can) =>
      createElement(PageView, {
        sidebar: sidebar.map((b) => b.build(can)),
        main: main.map((b) => b.build(can)),
      }),
    ),
    {
      sidebar(...v: Block[]) {
        sidebar = v;
        return self;
      },
      main(...v: Block[]) {
        main = v;
        return self;
      },
    },
  );
  return self;
}

export function GlowNotebookPages() {
  return block(() => createElement(PagesView));
}

export function GlowNotebookToolbar() {
  return block(() => createElement(ToolbarView));
}

export function GlowNotebookPaper() {
  return block(() => createElement(PaperView));
}

export function GlowNotebookProgressBar() {
  return block(() => createElement(ProgressBarView));
}
