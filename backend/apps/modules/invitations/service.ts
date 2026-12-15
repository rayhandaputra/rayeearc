import { BadRequestError, ConflictError, NotFoundError } from "../../builder";
import {
    InvitationModel,
    InvitationRsvpModel,
    InvitationWishModel,
} from "./model";

const mapInvitation = (row: InvitationModel) => {
    const v = row.get({ plain: true }) as Record<string, unknown>;
    return {
        id: String(v.id),
        userId: String(v.user_id),
        slug: String(v.slug),
        templateId: String(v.template_id),
        status: String(v.status) as "draft" | "published" | "expired",
        expiresAt: v.expires_at ? new Date(String(v.expires_at)).toISOString() : null,
        data: v.data,
        theme: v.theme ?? {},
        createdAt: new Date(String(v.created_on)).toISOString(),
        updatedAt: new Date(String(v.modified_on)).toISOString(),
    };
};

const mapRsvp = (row: InvitationRsvpModel) => {
    const v = row.get({ plain: true }) as Record<string, unknown>;
    return {
        id: String(v.id),
        invitationId: String(v.invitation_id),
        guestName: String(v.guest_name),
        attendance: String(v.attendance) as "hadir" | "tidak" | "ragu",
        guestCount: Number(v.guest_count),
        message: v.message ? String(v.message) : undefined,
        createdAt: new Date(String(v.created_on)).toISOString(),
    };
};

const mapWish = (row: InvitationWishModel) => {
    const v = row.get({ plain: true }) as Record<string, unknown>;
    return {
        id: String(v.id),
        invitationId: String(v.invitation_id),
        name: String(v.name),
        message: String(v.message),
        isHidden: Boolean(v.is_hidden),
        createdAt: new Date(String(v.created_on)).toISOString(),
    };
};

export const InvitationService = {
    getPublicBySlug: async (slug: string) => {
        const row = await InvitationModel.findOne({ where: { slug } });
        if (!row) throw new NotFoundError("Undangan tidak ditemukan");
        const invitation = mapInvitation(row);
        const wishes = await InvitationWishModel.findAll({
            where: { invitation_id: invitation.id, is_hidden: false },
            order: [["created_on", "DESC"]],
            limit: 50,
        });
        return {
            invitation,
            wishes: wishes.map(mapWish),
        };
    },

    listByUser: async (userId: string) => {
        const rows = await InvitationModel.findAll({
            where: { user_id: userId },
            order: [["modified_on", "DESC"]],
        });
        return rows.map(mapInvitation);
    },

    getById: async (id: string) => {
        const row = await InvitationModel.findByPk(id);
        if (!row) throw new NotFoundError("Undangan tidak ditemukan");
        return mapInvitation(row);
    },

    create: async (
        userId: string,
        payload: {
            slug: string;
            templateId: string;
            status: string;
            expiresAt?: string | null;
            data: unknown;
            theme: unknown;
        }
    ) => {
        const existing = await InvitationModel.findOne({ where: { slug: payload.slug } });
        if (existing) {
            throw new ConflictError(`Slug '${payload.slug}' sudah digunakan`);
        }
        const row = await InvitationModel.create({
            user_id: userId,
            slug: payload.slug,
            template_id: payload.templateId,
            status: payload.status,
            expires_at: payload.expiresAt ? new Date(payload.expiresAt) : null,
            data: payload.data,
            theme: payload.theme,
        });
        return mapInvitation(row);
    },

    update: async (
        id: string,
        payload: Partial<{
            slug: string;
            templateId: string;
            status: string;
            expiresAt: string | null;
            data: unknown;
            theme: unknown;
        }>
    ) => {
        const row = await InvitationModel.findByPk(id);
        if (!row) throw new NotFoundError("Undangan tidak ditemukan");
        await row.update({
            ...(payload.slug !== undefined ? { slug: payload.slug } : {}),
            ...(payload.templateId !== undefined ? { template_id: payload.templateId } : {}),
            ...(payload.status !== undefined ? { status: payload.status } : {}),
            ...(payload.expiresAt !== undefined
                ? { expires_at: payload.expiresAt ? new Date(payload.expiresAt) : null }
                : {}),
            ...(payload.data !== undefined ? { data: payload.data } : {}),
            ...(payload.theme !== undefined ? { theme: payload.theme } : {}),
        });
        return mapInvitation(row);
    },

    submitRsvp: async (
        slug: string,
        body: {
            guestName: string;
            attendance: "hadir" | "tidak" | "ragu";
            guestCount: number;
            message?: string;
            website?: string;
        }
    ) => {
        if (body.website) throw new BadRequestError("Invalid submission");
        const inv = await InvitationModel.findOne({ where: { slug } });
        if (!inv) throw new NotFoundError("Undangan tidak ditemukan");
        const row = await InvitationRsvpModel.create({
            invitation_id: inv.getDataValue("id"),
            guest_name: body.guestName,
            attendance: body.attendance,
            guest_count: body.guestCount,
            message: body.message ?? null,
        });
        return mapRsvp(row);
    },

    listWishes: async (slug: string) => {
        const inv = await InvitationModel.findOne({ where: { slug } });
        if (!inv) throw new NotFoundError("Undangan tidak ditemukan");
        const rows = await InvitationWishModel.findAll({
            where: { invitation_id: inv.getDataValue("id"), is_hidden: false },
            order: [["created_on", "DESC"]],
            limit: 50,
        });
        return rows.map(mapWish);
    },

    submitWish: async (
        slug: string,
        body: { name: string; message: string; website?: string }
    ) => {
        if (body.website) throw new BadRequestError("Invalid submission");
        const inv = await InvitationModel.findOne({ where: { slug } });
        if (!inv) throw new NotFoundError("Undangan tidak ditemukan");
        const row = await InvitationWishModel.create({
            invitation_id: inv.getDataValue("id"),
            name: body.name,
            message: body.message,
            is_hidden: false,
        });
        return mapWish(row);
    },
};
