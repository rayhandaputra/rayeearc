import { createPublicPage } from '~/builder/page';
import * as UI from '~/components/core';
import type { InvitationPageData } from '~/modules/invitation/constant';
import { meta, renderTemplate } from '~/modules/invitation/sections';

export { loader, headers } from '~/modules/invitation/server';
export { meta };
export const ErrorBoundary = UI.createErrorBoundary({
  homeTo: '/templates',
  homeLabel: 'Lihat Katalog Template',
});
export default createPublicPage<InvitationPageData>(renderTemplate);
