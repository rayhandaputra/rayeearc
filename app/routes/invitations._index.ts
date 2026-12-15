import { createPage } from '~/builder/page';
import * as UI from '~/components/core';
import type { InvitationLandingData } from '~/modules/invitation-dashboard/constant';
import { PlatformLandingSection } from '~/modules/invitation-dashboard/sections';

export { landingLoader as loader } from '~/modules/invitation-dashboard/server';

export const ErrorBoundary = UI.createErrorBoundary({
  homeTo: '/settings',
  homeLabel: 'Buka Pengaturan',
});

export default createPage<InvitationLandingData>((data) =>
  UI.Page('Platform Undangan Digital')
    .subtitle('Multi-template SSR digital wedding invitation dengan TS Builder.')
    .body(PlatformLandingSection(data)),
);
