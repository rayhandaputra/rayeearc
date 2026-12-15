import { createElement } from 'react';
import { block } from '~/builder/node';
import {
  TemplateCatalogFilterBar,
  TemplateCatalogGrid,
  type CatalogCardItem,
} from '../ui/template-catalog';

/** @example Catalog.FilterBar(tags, selectedTag) */
export function FilterBar(tags: string[], selectedTag: string) {
  return block(() => createElement(TemplateCatalogFilterBar, { tags, selectedTag }));
}

/** @example Catalog.Grid(templates) */
export function Grid(templates: CatalogCardItem[]) {
  return block(() => createElement(TemplateCatalogGrid, { templates }));
}
