import type { ThemeTokens } from '~/modules/invitation/constant';

export interface TemplateCatalogItem {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  tags: string[];
  theme: Partial<ThemeTokens>;
}

export interface CatalogPageData {
  templates: TemplateCatalogItem[];
  selectedTag: string;
  search: string;
  permissions: string[];
}
