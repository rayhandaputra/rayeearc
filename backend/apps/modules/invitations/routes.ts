import { defineModuleRoutes } from "../../builder";
import { INVITATION_PREFIX } from "./constant";
import {
    createInvitation,
    getInvitationById,
    getPublicInvitation,
    listMyInvitations,
    listWishes,
    submitRsvp,
    submitWish,
    updateInvitation,
} from "./handler";

export const invitationRoutes = defineModuleRoutes(INVITATION_PREFIX, (r) => {
    r.get("/public/:slug", getPublicInvitation);
    r.post("/public/:slug/rsvp", submitRsvp);
    r.get("/public/:slug/wishes", listWishes);
    r.post("/public/:slug/wishes", submitWish);

    r.get("/", listMyInvitations);
    r.post("/", createInvitation);
    r.get("/:id", getInvitationById);
    r.patch("/:id", updateInvitation);
});
