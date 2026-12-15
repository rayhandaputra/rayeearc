import type { LoaderFunctionArgs } from 'react-router';
import { getPermissions } from '~/builder/auth';
import { TEMPLATE_REGISTRY } from '~/modules/invitation/templates/registry';
import type { CatalogPageData } from './constant';

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const permissions = await getPermissions(request);
  const url = new URL(request.url);
  const selectedTag = url.searchParams.get('tag')?.trim() ?? '';
  const search = url.searchParams.get('search')?.trim() ?? '';

  const all = Object.values(TEMPLATE_REGISTRY).map((entry) => ({
    id: entry.id,
    name: entry.name,
    description: entry.description,
    thumbnail: entry.thumbnail,
    tags: entry.tags,
    theme: entry.theme,
  }));

  const templates = all.filter((item) => {
    const matchTag = !selectedTag || item.tags.includes(selectedTag);
    const matchSearch =
      !search || item.name.toLowerCase().includes(search.toLowerCase());
    return matchTag && matchSearch;
  });

  return {
    templates,
    selectedTag,
    search,
    permissions,
  } satisfies CatalogPageData;
};
