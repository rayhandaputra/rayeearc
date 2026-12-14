import { z } from "zod";

export const GLOW_WORK_PREFIX = "/glow/work";

export const WORK_BUCKETS = ["agenda", "carried_over", "next_7_days"] as const;
export const WORK_PRIORITIES = ["high", "medium", "low", "none"] as const;

export const CreateWorkTaskSchema = z.object({
    bucket: z.enum(WORK_BUCKETS).default("agenda"),
    title: z.string().min(1).max(255),
    subtitle: z.string().max(255).optional(),
    time: z.string().max(16).optional(),
    dot_color: z.string().max(16).default("#d97736"),
    priority: z.enum(WORK_PRIORITIES).default("none"),
    due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const UpdateWorkTaskSchema = z.object({
    bucket: z.enum(WORK_BUCKETS).optional(),
    title: z.string().min(1).max(255).optional(),
    subtitle: z.string().max(255).nullable().optional(),
    time: z.string().max(16).nullable().optional(),
    done: z.boolean().optional(),
    dot_color: z.string().max(16).optional(),
    priority: z.enum(WORK_PRIORITIES).optional(),
});

export const IdParamSchema = z.object({
    id: z.string().min(1).max(26),
});
