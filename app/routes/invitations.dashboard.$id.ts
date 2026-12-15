import { createPage } from '~/builder/page';
import * as UI from '~/components/core';
import {
  INVITATION_DASHBOARD_BREADCRUMB,
  type InvitationEditorData,
} from '~/modules/invitation-dashboard/constant';
import { DashboardEditorSection } from '~/modules/invitation-dashboard/sections';

export {
  editorAction as action,
  editorLoader as loader,
} from '~/modules/invitation-dashboard/server';

export const ErrorBoundary = UI.createErrorBoundary({
  homeTo: '/invitations/dashboard',
  homeLabel: 'Kembali ke Dashboard Undangan',
});

export default createPage<InvitationEditorData>((data) =>
  UI.Page(`Editor · ${data.invitation.slug}`)
    .subtitle('Ubah data mempelai, acara, tema, dan pratinjau template secara langsung.')
    .breadcrumb([
      ...INVITATION_DASHBOARD_BREADCRUMB,
      { label: data.invitation.slug, to: `/invitations/dashboard/${data.invitation.id}` },
    ])
    .body(DashboardEditorSection(data)),
);
