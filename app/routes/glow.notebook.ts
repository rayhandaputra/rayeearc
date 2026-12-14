import { createPage } from '~/builder/page';
import * as UI from '~/components/features/glow';
import type { GlowData } from '~/modules/glow/constant';
import {
  NotebookPages,
  NotebookPaper,
  NotebookToolbar,
} from '~/modules/glow/sections';

export { loader } from '~/modules/glow/server';

// Tab Notebook: sidebar halaman + toolbar + kertas bergaris.
export default createPage<GlowData>(() =>
  UI.GlowNotebookPage()
    .sidebar(NotebookPages())
    .main(
      NotebookToolbar(),
      NotebookPaper(),
    ),
);
