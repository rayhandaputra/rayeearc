import { z } from 'zod';
import type { Column, Crumb } from '~/builder/types';
import {
  INVITATION_STATUSES,
  InvitationDataSchema,
  ThemeTokensSchema,
  type Invitation,
  type ThemeTokens,
} from '~/modules/invitation/constant';

export const INVITATION_DASHBOARD_BREADCRUMB: Crumb[] = [
  { label: 'Undangan', to: '/invitations' },
  { label: 'Dashboard Undangan', to: '/invitations/dashboard' },
];

export const INVITATION_LIST_COLUMNS: Column[] = [
  { key: 'slug', label: 'Slug' },
  { key: 'couple', label: 'Pasangan' },
  { key: 'templateId', label: 'Template' },
  { key: 'status', label: 'Status' },
  { key: 'updatedAt', label: 'Diperbarui' },
];

export const UpsertInvitationSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug hanya huruf kecil, angka, dan tanda hubung'),
  templateId: z.string().min(1).max(64).default('floral-classic'),
  status: z.enum(INVITATION_STATUSES).default('draft'),
  expiresAt: z.string().nullable().optional(),
  data: InvitationDataSchema,
  theme: ThemeTokensSchema.default({}),
});

export type UpsertInvitationInput = z.infer<typeof UpsertInvitationSchema>;

export interface DashboardTemplateOptionItem {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  tags: string[];
  theme: Partial<ThemeTokens>;
}

export interface InvitationDashboardListData {
  invitations: Invitation[];
  filterStatus: string;
  search: string;
  templates: DashboardTemplateOptionItem[];
  permissions: string[];
}

export interface InvitationEditorData {
  invitation: Invitation;
  templates: DashboardTemplateOptionItem[];
  permissions: string[];
}

export interface InvitationLandingData {
  templateCount: number;
  sampleSlug: string;
  permissions: string[];
}
