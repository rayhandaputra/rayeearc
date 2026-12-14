import { z } from "zod";

export const GLOW_CALENDAR_PREFIX = "/glow/calendar";

export const CreateCalendarEventSchema = z.object({
    event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    title: z.string().min(1).max(255),
    color: z.string().max(16).optional(),
});

export const UpdateCalendarEventSchema = z.object({
    event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    title: z.string().min(1).max(255).optional(),
    color: z.string().max(16).nullable().optional(),
});

export const IdParamSchema = z.object({
    id: z.string().min(1).max(26),
});
