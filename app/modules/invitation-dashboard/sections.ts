import * as UI from '~/components/core';
import * as InvDash from '~/components/features/invitation-dashboard';
import type {
  InvitationDashboardListData,
  InvitationEditorData,
  InvitationLandingData,
} from './constant';

export const DashboardFilterSection = ({
  filterStatus,
  search,
  templates,
  permissions,
}: InvitationDashboardListData) =>
  InvDash.FilterBar(
    filterStatus,
    search,
    templates,
    permissions.includes('invitation.create'),
  );

export const DashboardSummarySection = ({ invitations }: InvitationDashboardListData) => {
  const published = invitations.filter((i) => i.status === 'published').length;
  const draft = invitations.filter((i) => i.status === 'draft').length;
  return UI.Grid(3).body(
    UI.Card('Total Undangan').body(UI.Stat('Terdaftar', invitations.length)),
    UI.Card('Aktif / Published').body(UI.Stat('Tayang', published)),
    UI.Card('Konsep / Draft').body(UI.Stat('Draft', draft)),
  );
};

export const DashboardListSection = ({ invitations }: InvitationDashboardListData) =>
  InvDash.ListTable(invitations);

export const DashboardEditorSection = ({ invitation, templates }: InvitationEditorData) =>
  InvDash.Editor(invitation, templates);

export const PlatformLandingSection = ({
  templateCount,
  sampleSlug,
}: InvitationLandingData) => InvDash.PlatformHero(templateCount, sampleSlug);
