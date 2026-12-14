import { defineEndpoint, HttpStatusCode } from "../../builder";
import { CreateCalendarEventSchema, IdParamSchema, UpdateCalendarEventSchema } from "./constant";
import { GlowCalendarService } from "./service";

export const listCalendarEvents = defineEndpoint({
    run: () => GlowCalendarService.list(),
});

export const createCalendarEvent = defineEndpoint({
    body: CreateCalendarEventSchema,
    status: HttpStatusCode.CREATED,
    run: ({ body }) => GlowCalendarService.create(body),
});

export const updateCalendarEvent = defineEndpoint({
    params: IdParamSchema,
    body: UpdateCalendarEventSchema,
    run: ({ params, body }) => GlowCalendarService.update(params.id, body),
});

export const deleteCalendarEvent = defineEndpoint({
    params: IdParamSchema,
    run: ({ params }) => GlowCalendarService.remove(params.id),
});
