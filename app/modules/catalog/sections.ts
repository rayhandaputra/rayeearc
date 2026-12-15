import * as Catalog from '~/components/features/catalog';
import type { CatalogPageData } from './constant';

const ALL_TAGS = [
  'Klasik',
  'Champagne',
  'Ornamen',
  'Hangat',
  'Amplop',
  'Minimalis',
  'Editorial',
  'Monokrom',
];

export const CatalogFilterSection = ({ selectedTag }: CatalogPageData) =>
  Catalog.FilterBar(ALL_TAGS, selectedTag);

export const CatalogGridSection = ({ templates }: CatalogPageData) =>
  Catalog.Grid(templates);
