import { createElement } from 'react';
import { block } from '~/builder/node';
import type { DashboardInvitationRecord, DashboardTemplateOption } from '../types';
import { InvitationEditor } from '../ui/invitation-editor';
import { InvitationFilterBar } from '../ui/invitation-filter-bar';
import { InvitationPlatformHero } from '../ui/invitation-landing';
import { InvitationListTable } from '../ui/invitation-list-table';

/** @example InvDash.FilterBar(filterStatus, search, templates, true) */
export function FilterBar(
  filterStatus: string,
  search: string,
  templates: DashboardTemplateOption[],
  canCreate: boolean,
) {
  return block(() =>
    createElement(InvitationFilterBar, { filterStatus, search, templates, canCreate }),
  );
}

/** @example InvDash.ListTable(invitations) */
export function ListTable(invitations: DashboardInvitationRecord[]) {
  return block(() => createElement(InvitationListTable, { invitations }));
}

/** @example InvDash.Editor(invitation, templates) */
export function Editor(
  invitation: DashboardInvitationRecord,
  templates: DashboardTemplateOption[],
) {
  return block(() => createElement(InvitationEditor, { invitation, templates }));
}

/** @example InvDash.PlatformHero(2, 'anisa-fajar') */
export function PlatformHero(templateCount: number, sampleSlug: string) {
  return block(() =>
    createElement(InvitationPlatformHero, { templateCount, sampleSlug }),
  );
}
