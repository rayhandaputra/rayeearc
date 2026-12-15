import { defineEndpoint, HttpStatusCode } from "../../builder";
import {
    CreateRsvpSchema,
    CreateWishSchema,
    IdParamSchema,
    SlugParamSchema,
    UpsertInvitationSchema,
} from "./constant";
import { InvitationService } from "./service";

const DEFAULT_USER_ID = "01JUSERSEED000000000000001";

export const getPublicInvitation = defineEndpoint({
    params: SlugParamSchema,
    run: ({ params }) => InvitationService.getPublicBySlug(params.slug),
});

export const listMyInvitations = defineEndpoint({
    run: ({ user }) => InvitationService.listByUser(user?.id ?? DEFAULT_USER_ID),
});

export const getInvitationById = defineEndpoint({
    params: IdParamSchema,
    run: ({ params }) => InvitationService.getById(params.id),
});

export const createInvitation = defineEndpoint({
    body: UpsertInvitationSchema,
    status: HttpStatusCode.CREATED,
    run: ({ user, body }) =>
        InvitationService.create(user?.id ?? DEFAULT_USER_ID, body),
});

export const updateInvitation = defineEndpoint({
    params: IdParamSchema,
    body: UpsertInvitationSchema.partial(),
    run: ({ params, body }) => InvitationService.update(params.id, body),
});

export const submitRsvp = defineEndpoint({
    params: SlugParamSchema,
    body: CreateRsvpSchema,
    status: HttpStatusCode.CREATED,
    run: ({ params, body }) => InvitationService.submitRsvp(params.slug, body),
});

export const listWishes = defineEndpoint({
    params: SlugParamSchema,
    run: ({ params }) => InvitationService.listWishes(params.slug),
});

export const submitWish = defineEndpoint({
    params: SlugParamSchema,
    body: CreateWishSchema,
    status: HttpStatusCode.CREATED,
    run: ({ params, body }) => InvitationService.submitWish(params.slug, body),
});
