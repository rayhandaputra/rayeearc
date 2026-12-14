import { defineModuleRoutes } from "../../builder";
import { GLOW_CALENDAR_PREFIX } from "./constant";
import {
    createCalendarEvent,
    deleteCalendarEvent,
    listCalendarEvents,
    updateCalendarEvent,
} from "./handler";

export const glowCalendarRoutes = defineModuleRoutes(GLOW_CALENDAR_PREFIX, (r) => {
    r.get("/events", listCalendarEvents);
    r.post("/events", createCalendarEvent);
    r.patch("/events/:id", updateCalendarEvent);
    r.delete("/events/:id", deleteCalendarEvent);
});
