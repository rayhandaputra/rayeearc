import { softDeleteRecordById, updateRecordById } from "../../shared";
import { GlowCalendarEventModel } from "./model";

export const GlowCalendarService = {
    list: async () => {
        const rows = await GlowCalendarEventModel.findAll({
            order: [["event_date", "ASC"], ["created_on", "ASC"]],
        });
        return rows.map((r) => r.get({ plain: true }));
    },

    create: async (body: { event_date: string; title: string; color?: string }) => {
        const row = await GlowCalendarEventModel.create({
            event_date: body.event_date,
            title: body.title,
            color: body.color ?? null,
        });
        return row.get({ plain: true });
    },

    update: (id: string, patch: Record<string, unknown>) =>
        updateRecordById(GlowCalendarEventModel, id, patch, "Calendar event"),

    remove: (id: string) => softDeleteRecordById(GlowCalendarEventModel, id, "Calendar event"),
};
