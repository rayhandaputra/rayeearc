// Server-only invitation store & backend API bridge.
import { api, getApiBaseUrl } from '~/builder/api';
import {
  INVITATION_API,
  SEED_INVITATION,
  type Invitation,
  type InvitationWishItem,
} from './constant';
import { RSVP_API, type CreateRsvpInput, type Rsvp } from '~/modules/rsvp/constant';
import { SEED_WISHES, WISHES_API, type CreateWishInput, type Wish } from '~/modules/wishes/constant';

const memoryInvitations = new Map<string, Invitation>([
  [SEED_INVITATION.id, structuredClone(SEED_INVITATION)],
]);
const memoryRsvps: Rsvp[] = [];
const memoryWishes: Wish[] = structuredClone(SEED_WISHES);
const slugCacheVersions = new Map<string, number>();

export function getInvitationCacheVersion(slug: string): number {
  return slugCacheVersions.get(slug) ?? 1;
}

export function invalidateInvitationCache(slug: string): number {
  const next = getInvitationCacheVersion(slug) + 1;
  slugCacheVersions.set(slug, next);
  return next;
}

export interface PublicInvitationPayload {
  invitation: Invitation;
  wishes: InvitationWishItem[];
}

export async function getPublicInvitationBySlug(
  request: Request,
  slug: string,
): Promise<PublicInvitationPayload | null> {
  if (getApiBaseUrl()) {
    try {
      return await api.get<PublicInvitationPayload>(request, INVITATION_API.PUBLIC_DETAIL(slug));
    } catch (err) {
      if (err instanceof Response && err.status === 404) return null;
      throw err;
    }
  }

  for (const inv of memoryInvitations.values()) {
    if (inv.slug === slug) {
      const wishes = memoryWishes
        .filter((w) => w.invitationId === inv.id && !w.isHidden)
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
      return { invitation: inv, wishes };
    }
  }
  return null;
}

export async function listUserInvitations(request: Request): Promise<Invitation[]> {
  if (getApiBaseUrl()) {
    return api.get<Invitation[]>(request, INVITATION_API.LIST);
  }
  return Array.from(memoryInvitations.values()).sort((a, b) =>
    a.updatedAt < b.updatedAt ? 1 : -1,
  );
}

export async function getInvitationById(
  request: Request,
  id: string,
): Promise<Invitation | null> {
  if (getApiBaseUrl()) {
    try {
      return await api.get<Invitation>(request, INVITATION_API.DETAIL(id));
    } catch (err) {
      if (err instanceof Response && err.status === 404) return null;
      throw err;
    }
  }
  return memoryInvitations.get(id) ?? null;
}

export async function submitPublicRsvp(
  request: Request,
  slug: string,
  input: CreateRsvpInput,
): Promise<Rsvp> {
  if (getApiBaseUrl()) {
    return api.post<Rsvp>(
      request,
      RSVP_API.SUBMIT(slug),
      input as unknown as Record<string, unknown>,
    );
  }
  const found = await getPublicInvitationBySlug(request, slug);
  if (!found) throw new Response('Undangan tidak ditemukan', { status: 404 });

  const item: Rsvp = {
    id: `rsvp-${Date.now()}`,
    invitationId: found.invitation.id,
    guestName: input.guestName,
    attendance: input.attendance,
    guestCount: input.guestCount,
    message: input.message,
    createdAt: new Date().toISOString(),
  };
  memoryRsvps.unshift(item);
  return item;
}

export async function listPublicWishes(request: Request, slug: string): Promise<Wish[]> {
  if (getApiBaseUrl()) {
    return api.get<Wish[]>(request, WISHES_API.LIST(slug));
  }
  const found = await getPublicInvitationBySlug(request, slug);
  return found?.wishes ?? [];
}

export async function submitPublicWish(
  request: Request,
  slug: string,
  input: CreateWishInput,
): Promise<Wish> {
  if (getApiBaseUrl()) {
    return api.post<Wish>(
      request,
      WISHES_API.SUBMIT(slug),
      input as unknown as Record<string, unknown>,
    );
  }
  const found = await getPublicInvitationBySlug(request, slug);
  if (!found) throw new Response('Undangan tidak ditemukan', { status: 404 });

  const wish: Wish = {
    id: `wish-${Date.now()}`,
    invitationId: found.invitation.id,
    name: input.name,
    message: input.message,
    isHidden: false,
    createdAt: new Date().toISOString(),
  };
  memoryWishes.unshift(wish);
  invalidateInvitationCache(slug);
  return wish;
}

export type UpsertInvitationPayload = {
  slug: string;
  templateId: string;
  status: 'draft' | 'published' | 'expired';
  expiresAt?: string | null;
  data: Invitation['data'];
  theme: Invitation['theme'];
};

export async function createUserInvitation(
  request: Request,
  userId: string,
  payload: UpsertInvitationPayload,
): Promise<Invitation> {
  if (getApiBaseUrl()) {
    const created = await api.post<Invitation>(
      request,
      INVITATION_API.CREATE,
      payload as unknown as Record<string, unknown>,
    );
    invalidateInvitationCache(created.slug);
    return created;
  }

  for (const existing of memoryInvitations.values()) {
    if (existing.slug === payload.slug) {
      throw new Response(`Slug '${payload.slug}' sudah digunakan`, { status: 409 });
    }
  }

  const now = new Date().toISOString();
  const created: Invitation = {
    id: `inv-${Date.now()}`,
    userId,
    slug: payload.slug,
    templateId: payload.templateId,
    status: payload.status,
    expiresAt: payload.expiresAt ?? null,
    data: payload.data,
    theme: payload.theme ?? {},
    createdAt: now,
    updatedAt: now,
  };
  memoryInvitations.set(created.id, created);
  invalidateInvitationCache(created.slug);
  return created;
}

export async function updateUserInvitation(
  request: Request,
  id: string,
  payload: Partial<UpsertInvitationPayload>,
): Promise<Invitation> {
  if (getApiBaseUrl()) {
    const updated = await api.patch<Invitation>(
      request,
      INVITATION_API.UPDATE(id),
      payload as unknown as Record<string, unknown>,
    );
    invalidateInvitationCache(updated.slug);
    return updated;
  }

  const existing = memoryInvitations.get(id);
  if (!existing) {
    throw new Response('Undangan tidak ditemukan', { status: 404 });
  }

  if (payload.slug && payload.slug !== existing.slug) {
    for (const item of memoryInvitations.values()) {
      if (item.id !== id && item.slug === payload.slug) {
        throw new Response(`Slug '${payload.slug}' sudah digunakan`, { status: 409 });
      }
    }
  }

  const updated: Invitation = {
    ...existing,
    ...(payload.slug !== undefined ? { slug: payload.slug } : {}),
    ...(payload.templateId !== undefined ? { templateId: payload.templateId } : {}),
    ...(payload.status !== undefined ? { status: payload.status } : {}),
    ...(payload.expiresAt !== undefined ? { expiresAt: payload.expiresAt } : {}),
    ...(payload.data !== undefined ? { data: payload.data } : {}),
    ...(payload.theme !== undefined ? { theme: payload.theme } : {}),
    updatedAt: new Date().toISOString(),
  };
  memoryInvitations.set(id, updated);
  invalidateInvitationCache(existing.slug);
  if (updated.slug !== existing.slug) {
    invalidateInvitationCache(updated.slug);
  }
  return updated;
}
