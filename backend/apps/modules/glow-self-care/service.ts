import { NotFoundError } from "../../builder";
import { softDeleteRecordById, updateRecordById } from "../../shared";
import { GlowSelfCareRoutineModel, GlowSelfCareStepModel } from "./model";

export const GlowSelfCareService = {
    listRoutines: async () => {
        const rows = await GlowSelfCareRoutineModel.findAll({
            include: [{ model: GlowSelfCareStepModel, as: "steps", required: false }],
            order: [
                ["sort_order", "ASC"],
                ["created_on", "ASC"],
                [{ model: GlowSelfCareStepModel, as: "steps" }, "sort_order", "ASC"],
                [{ model: GlowSelfCareStepModel, as: "steps" }, "created_on", "ASC"],
            ],
        });
        return rows.map((r) => r.get({ plain: true }));
    },

    createRoutine: async (body: { title: string }) => {
        const row = await GlowSelfCareRoutineModel.create({ title: body.title });
        return { ...row.get({ plain: true }), steps: [] };
    },

    deleteRoutine: (id: string) =>
        softDeleteRecordById(GlowSelfCareRoutineModel, id, "Self-care routine"),

    createStep: async (body: {
        routine_id: string;
        title: string;
        note?: string;
        to_buy?: boolean;
    }) => {
        const routine = await GlowSelfCareRoutineModel.findByPk(body.routine_id);
        if (!routine) throw new NotFoundError("Self-care routine not found");
        const row = await GlowSelfCareStepModel.create({
            routine_id: body.routine_id,
            title: body.title,
            note: body.note ?? null,
            to_buy: body.to_buy ?? false,
            done_on: [],
        });
        return row.get({ plain: true });
    },

    updateStep: (id: string, patch: Record<string, unknown>) =>
        updateRecordById(GlowSelfCareStepModel, id, patch, "Self-care step"),

    deleteStep: (id: string) =>
        softDeleteRecordById(GlowSelfCareStepModel, id, "Self-care step"),
};
