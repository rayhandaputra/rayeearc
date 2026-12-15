import { createPage } from '~/builder/page';
import * as UI from '~/components/core';
import type { CatalogPageData } from '~/modules/catalog/constant';
import { CatalogFilterSection, CatalogGridSection } from '~/modules/catalog/sections';

export { loader } from '~/modules/catalog/server';

export const ErrorBoundary = UI.createErrorBoundary({
  homeTo: '/invitations',
  homeLabel: 'Kembali ke Beranda Undangan',
});

export default createPage<CatalogPageData>((data) =>
  UI.Page('Katalog Template Undangan')
    .subtitle('Satu engine undangan dengan berbagai tema dan variasi tata letak.')
    .header(CatalogFilterSection(data))
    .body(CatalogGridSection(data)),
);
