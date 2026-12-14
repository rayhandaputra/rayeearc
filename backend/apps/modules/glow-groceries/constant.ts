import { z } from "zod";

export const GLOW_GROCERIES_PREFIX = "/glow/groceries";

export const CreateGroceryListSchema = z.object({
    title: z.string().min(1).max(255),
    subtitle: z.string().max(255).optional(),
});

export const CreateGroceryItemSchema = z.object({
    list_id: z.string().min(1).max(26),
    name: z.string().min(1).max(255),
    qty: z.string().max(64).optional(),
});

export const UpdateGroceryItemSchema = z.object({
    name: z.string().min(1).max(255).optional(),
    qty: z.string().max(64).nullable().optional(),
    done: z.boolean().optional(),
});

export const UpsertMealPlanSchema = z.object({
    plan_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    first_meal: z.string().nullable().optional(),
    lunch: z.string().nullable().optional(),
    dinner: z.string().nullable().optional(),
    extras: z.array(z.string()).optional(),
});

export const IdParamSchema = z.object({
    id: z.string().min(1).max(26),
});
