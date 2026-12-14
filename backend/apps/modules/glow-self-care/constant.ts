import { z } from "zod";

export const GLOW_SELF_CARE_PREFIX = "/glow/self-care";

export const CreateRoutineSchema = z.object({
    title: z.string().min(1).max(255),
});

export const CreateStepSchema = z.object({
    routine_id: z.string().min(1).max(26),
    title: z.string().min(1).max(255),
    note: z.string().optional(),
    to_buy: z.boolean().optional(),
});

export const UpdateStepSchema = z.object({
    title: z.string().min(1).max(255).optional(),
    note: z.string().nullable().optional(),
    to_buy: z.boolean().optional(),
    done_on: z.array(z.string()).optional(),
});

export const IdParamSchema = z.object({
    id: z.string().min(1).max(26),
});
