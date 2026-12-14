import { z } from "zod";

export const GLOW_MONEY_PREFIX = "/glow/money";

export const MONEY_CATEGORIES = [
    "groceries",
    "rent",
    "gas",
    "bills",
    "loans",
    "fun",
    "clothes",
    "other",
] as const;

export const CreateExpenseSchema = z.object({
    amount: z.number().positive(),
    note: z.string().optional(),
    expense_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    category: z.enum(MONEY_CATEGORIES),
});

export const CreateBillSchema = z.object({
    title: z.string().min(1).max(255),
    amount: z.number().positive(),
    category: z.enum(MONEY_CATEGORIES),
    due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const UpdateBillSchema = z.object({
    title: z.string().min(1).max(255).optional(),
    amount: z.number().positive().optional(),
    is_paid: z.boolean().optional(),
});

export const CreateIncomeSchema = z.object({
    source: z.string().min(1).max(255),
    amount: z.number().positive(),
    income_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const IdParamSchema = z.object({
    id: z.string().min(1).max(26),
});
