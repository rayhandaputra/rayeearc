import { createElement } from 'react';
import { block } from '~/builder/node';
import { GlowCategoryRowView } from '../ui/glow-category-row';

export function GlowCategoryRow() {
  return block(() => createElement(GlowCategoryRowView));
}
