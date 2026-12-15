import { createPage } from '~/builder/page';
import * as UI from '~/components/core';
import {
  INVITATION_DASHBOARD_BREADCRUMB,
  type InvitationDashboardListData,
} from '~/modules/invitation-dashboard/constant';
import {
  DashboardFilterSection,
  DashboardListSection,
  DashboardSummarySection,
} from '~/modules/invitation-dashboard/sections';

export {
  listAction as action,
  listLoader as loader,
} from '~/modules/invitation-dashboard/server';

export const ErrorBoundary = UI.createErrorBoundary({
  homeTo: '/invitations',
  homeLabel: 'Kembali ke Landing Undangan',
});

export default createPage<InvitationDashboardListData>((data) =>
  UI.Page('Dashboard Undangan')
    .subtitle('Kelola daftar undangan pernikahan digital dan status publikasi.')
    .breadcrumb(INVITATION_DASHBOARD_BREADCRUMB)
    .header(DashboardFilterSection(data))
    .body(DashboardSummarySection(data), DashboardListSection(data)),
);
