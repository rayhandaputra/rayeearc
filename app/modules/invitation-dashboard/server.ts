import { redirect, type LoaderFunctionArgs } from 'react-router';
import { z } from 'zod';
import { defineActions } from '~/builder/action';
import { getPermissions, getSessionUserId } from '~/builder/auth';
import { decodeQuery } from '~/builder/query';
import { SEED_INVITATION } from '~/modules/invitation/constant';
import {
  createUserInvitation,
  getInvitationById,
  listUserInvitations,
  updateUserInvitation,
} from '~/modules/invitation/store.server';
import { TEMPLATE_REGISTRY } from '~/modules/invitation/templates/registry';
import {
  UpsertInvitationSchema,
  type DashboardTemplateOptionItem,
  type InvitationDashboardListData,
  type InvitationEditorData,
  type InvitationLandingData,
} from './constant';

const getTemplateOptions = (): DashboardTemplateOptionItem[] =>
  Object.values(TEMPLATE_REGISTRY).map((tpl) => ({
    id: tpl.id,
    name: tpl.name,
    description: tpl.description,
    thumbnail: tpl.thumbnail,
    tags: tpl.tags,
    theme: tpl.theme,
  }));

const CreateInvitationQuickSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, 'Slug minimal 2 karakter')
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug hanya huruf kecil, angka, dan tanda hubung'),
  brideName: z.string().trim().min(1, 'Nama mempelai wanita wajib diisi').max(120),
  groomName: z.string().trim().min(1, 'Nama mempelai pria wajib diisi').max(120),
  templateId: z.string().min(1).max(64).default('floral-classic'),
});

export const landingLoader = async ({ request }: LoaderFunctionArgs) => {
  const permissions = await getPermissions(request);
  return {
    templateCount: Object.keys(TEMPLATE_REGISTRY).length,
    sampleSlug: 'anisa-fajar',
    permissions,
  } satisfies InvitationLandingData;
};

export const listLoader = async ({ request }: LoaderFunctionArgs) => {
  const permissions = await getPermissions(request);
  if (!permissions.includes('invitation.read')) {
    throw new Response('Tidak diizinkan', { status: 403 });
  }

  const url = new URL(request.url);
  const query = decodeQuery(url.searchParams.get('q'));
  const filterStatus = query.filter || 'all';
  const search = query.mode || '';

  const all = await listUserInvitations(request);
  const invitations = all.filter((inv) => {
    const matchStatus = filterStatus === 'all' || inv.status === filterStatus;
    const matchSearch =
      !search ||
      inv.slug.toLowerCase().includes(search.toLowerCase()) ||
      inv.data.couple.bride.name.toLowerCase().includes(search.toLowerCase()) ||
      inv.data.couple.groom.name.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return {
    invitations,
    filterStatus,
    search,
    templates: getTemplateOptions(),
    permissions,
  } satisfies InvitationDashboardListData;
};

export const listAction = defineActions({
  'invitation-create': {
    can: 'invitation.create',
    schema: CreateInvitationQuickSchema,
    run: async (request, rawData) => {
      const input = rawData as z.infer<typeof CreateInvitationQuickSchema>;
      const userId = await getSessionUserId(request);
      const brideNick = input.brideName.split(' ')[0] || input.brideName;
      const groomNick = input.groomName.split(' ')[0] || input.groomName;

      const base = structuredClone(SEED_INVITATION.data);
      base.couple.bride.name = input.brideName;
      base.couple.bride.nickname = brideNick;
      base.couple.groom.name = input.groomName;
      base.couple.groom.nickname = groomNick;
      base.cover.tagline = `The Wedding of ${brideNick} & ${groomNick}`;

      const created = await createUserInvitation(request, userId, {
        slug: input.slug,
        templateId:
          input.templateId in TEMPLATE_REGISTRY ? input.templateId : 'floral-classic',
        status: 'draft',
        data: base,
        theme: {},
      });
      throw redirect(`/invitations/dashboard/${encodeURIComponent(created.id)}`);
    },
  },
});

export const editorLoader = async ({ request, params }: LoaderFunctionArgs) => {
  const permissions = await getPermissions(request);
  if (!permissions.includes('invitation.read')) {
    throw new Response('Tidak diizinkan', { status: 403 });
  }

  const id = String(params.id ?? '').trim();
  const invitation = await getInvitationById(request, id);
  if (!invitation) {
    throw new Response('Undangan tidak ditemukan', { status: 404 });
  }

  return {
    invitation,
    templates: getTemplateOptions(),
    permissions,
  } satisfies InvitationEditorData;
};

export const editorAction = defineActions({
  'invitation-save': {
    can: 'invitation.update',
    run: async (request, data, { params }) => {
      const id = String(params.id ?? '').trim();
      let rawPayload: unknown;
      try {
        rawPayload =
          typeof data.payload === 'string' ? JSON.parse(data.payload) : data.payload;
      } catch {
        return { ok: false, error: 'Format payload editor tidak valid' };
      }

      const parsed = UpsertInvitationSchema.safeParse(rawPayload);
      if (!parsed.success) {
        const msg = parsed.error.issues[0]?.message || 'Validasi data undangan gagal';
        return { ok: false, error: msg };
      }

      const updated = await updateUserInvitation(request, id, parsed.data);
      return { ok: true, invitation: updated };
    },
  },
});
