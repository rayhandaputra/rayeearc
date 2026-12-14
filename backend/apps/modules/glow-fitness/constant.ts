import { z } from "zod";

export const GLOW_FITNESS_PREFIX = "/glow/fitness";

export const CreateWorkoutSchema = z.object({
    workout_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    activity: z.string().min(1).max(255),
    time: z.string().min(1).max(16),
    length_min: z.number().int().min(1).max(600),
    note: z.string().optional(),
});

export const UpdateWorkoutSchema = z.object({
    activity: z.string().min(1).max(255).optional(),
    time: z.string().min(1).max(16).optional(),
    length_min: z.number().int().min(1).max(600).optional(),
    note: z.string().nullable().optional(),
    done: z.boolean().optional(),
});

export const IdParamSchema = z.object({
    id: z.string().min(1).max(26),
});
