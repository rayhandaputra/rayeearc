import { z } from "zod";

export const GLOW_TODAY_PREFIX = "/glow";

export const GLOW_TABS = [
    { id: "today", label: "Today" },
    { id: "work", label: "Work" },
    { id: "calendar", label: "Calendar" },
    { id: "groceries", label: "Groceries" },
    { id: "self-care", label: "Self-care" },
    { id: "fitness", label: "Fitness" },
    { id: "notebook", label: "Notebook" },
    { id: "money", label: "Money" },
] as const;

export const MOOD_OPTIONS = ["Heavy", "Low", "Okay", "Good", "Bright"] as const;

export const WEEK_DAYS = [
    { id: "mon", dayShort: "Mon", dayNum: 30, progress: 85, dayName: "Monday", subtitle: "Nov 30 · Deep work day" },
    { id: "tue", dayShort: "Tue", dayNum: 1, progress: 92, dayName: "Tuesday", subtitle: "Dec 1 · Studio day" },
    { id: "wed", dayShort: "Wed", dayNum: 2, progress: 78, dayName: "Wednesday", subtitle: "Dec 2 · Midweek reset" },
    { id: "thu", dayShort: "Thu", dayNum: 3, progress: 65, dayName: "Thursday", subtitle: "Dec 3 · Build day" },
    { id: "fri", dayShort: "Fri", dayNum: 4, progress: 88, dayName: "Friday", subtitle: "Dec 4 · Wrap-up day" },
    { id: "sat", dayShort: "Sat", dayNum: 5, progress: 80, dayName: "Saturday", subtitle: "Dec 5 · Home day" },
    { id: "sun", dayShort: "Sun", dayNum: 6, progress: 45, dayName: "Sunday", subtitle: "Dec 6 · Rest & plan" },
] as const;

export const UpdatePreferenceSchema = z.object({
    locale: z.enum(["EN", "ID"]).optional(),
    is_dark: z.boolean().optional(),
    water_goal: z.number().int().min(1).max(30).optional(),
    fitness_goal: z.number().int().min(1).max(14).optional(),
    selected_day_id: z.string().min(1).max(8).optional(),
});

export const UpsertDailyLogSchema = z.object({
    log_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    water_glasses: z.number().int().min(0).max(30).optional(),
    mood: z.enum(MOOD_OPTIONS).optional(),
    energy: z.number().int().min(1).max(5).optional(),
    self_care_day_tag: z.string().max(64).nullable().optional(),
});

export const CreateScheduleSchema = z.object({
    log_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    time: z.string().min(1).max(16),
    title: z.string().min(1).max(255),
    subtitle: z.string().max(255).optional(),
});

export const UpdateScheduleSchema = z.object({
    time: z.string().min(1).max(16).optional(),
    title: z.string().min(1).max(255).optional(),
    subtitle: z.string().max(255).nullable().optional(),
    done: z.boolean().optional(),
});

export const CreateTrackerSchema = z.object({
    log_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    title: z.string().min(1).max(255),
    subtitle: z.string().max(255).optional(),
});

export const UpdateTrackerSchema = z.object({
    title: z.string().min(1).max(255).optional(),
    subtitle: z.string().max(255).nullable().optional(),
    done: z.boolean().optional(),
});

export const CreateHabitSchema = z.object({
    title: z.string().min(1).max(255),
});

export const UpdateHabitSchema = z.object({
    title: z.string().min(1).max(255).optional(),
    done: z.boolean().optional(),
    week_dots: z.array(z.boolean()).length(7).optional(),
});

export const CreateReminderSchema = z.object({
    title: z.string().min(1).max(255),
});

export const UpdateReminderSchema = z.object({
    title: z.string().min(1).max(255).optional(),
    done: z.boolean().optional(),
});

export const IdParamSchema = z.object({
    id: z.string().min(1).max(26),
});
