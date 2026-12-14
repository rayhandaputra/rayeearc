import { softDeleteRecordById, updateRecordById } from "../../shared";
import { GlowWorkTaskModel } from "./model";

export const GlowWorkService = {
    list: async () => {
        const rows = await GlowWorkTaskModel.findAll({
            order: [["sort_order", "ASC"], ["created_on", "ASC"]],
        });
        return rows.map((r) => r.get({ plain: true }));
    },

    create: async (body: {
        bucket: string;
        title: string;
        subtitle?: string;
        time?: string;
        dot_color: string;
        priority: string;
        due_date?: string;
    }) => {
        const row = await GlowWorkTaskModel.create({
            bucket: body.bucket,
            title: body.title,
            subtitle: body.subtitle ?? null,
            time: body.time ?? null,
            done: false,
            dot_color: body.dot_color,
            priority: body.priority,
            due_date: body.due_date ?? null,
        });
        return row.get({ plain: true });
    },

    update: (id: string, patch: Record<string, unknown>) =>
        updateRecordById(GlowWorkTaskModel, id, patch, "Work task"),

    moveAllCarriedToToday: async () => {
        const [count] = await GlowWorkTaskModel.update(
            { bucket: "agenda", subtitle: "Today" },
            { where: { bucket: "carried_over" } }
        );
        return { moved: count };
    },

    remove: (id: string) => softDeleteRecordById(GlowWorkTaskModel, id, "Work task"),
};
