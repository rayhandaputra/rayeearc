import { softDeleteRecordById, updateRecordById } from "../../shared";
import { GlowNotebookPageModel } from "./model";

export const GlowNotebookService = {
    list: async () => {
        const rows = await GlowNotebookPageModel.findAll({
            order: [["modified_on", "DESC"]],
        });
        return rows.map((r) => r.get({ plain: true }));
    },

    create: async (body: { category: string; title: string; content: string }) => {
        const row = await GlowNotebookPageModel.create({
            category: body.category || "General",
            title: body.title,
            content: body.content,
        });
        return row.get({ plain: true });
    },

    update: (id: string, patch: Record<string, unknown>) =>
        updateRecordById(GlowNotebookPageModel, id, patch, "Notebook page"),

    remove: (id: string) => softDeleteRecordById(GlowNotebookPageModel, id, "Notebook page"),
};
