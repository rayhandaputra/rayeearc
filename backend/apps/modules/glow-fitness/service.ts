import { softDeleteRecordById, updateRecordById } from "../../shared";
import { GlowFitnessWorkoutModel } from "./model";

export const GlowFitnessService = {
    list: async () => {
        const rows = await GlowFitnessWorkoutModel.findAll({
            order: [["workout_date", "DESC"], ["created_on", "ASC"]],
        });
        return rows.map((r) => r.get({ plain: true }));
    },

    create: async (body: {
        workout_date: string;
        activity: string;
        time: string;
        length_min: number;
        note?: string;
    }) => {
        const row = await GlowFitnessWorkoutModel.create({
            workout_date: body.workout_date,
            activity: body.activity,
            time: body.time,
            length_min: body.length_min,
            note: body.note ?? null,
            done: false,
        });
        return row.get({ plain: true });
    },

    update: (id: string, patch: Record<string, unknown>) =>
        updateRecordById(GlowFitnessWorkoutModel, id, patch, "Workout"),

    remove: (id: string) => softDeleteRecordById(GlowFitnessWorkoutModel, id, "Workout"),
};
