import type { Model, ModelStatic } from "sequelize";
import { NotFoundError } from "../../builder";
import { GLOW_TABS, MOOD_OPTIONS, WEEK_DAYS } from "./constant";
import {
    GlowDailyLogModel,
    GlowHabitModel,
    GlowPreferenceModel,
    GlowReminderModel,
    GlowScheduleModel,
    GlowTrackerModel,
} from "./model";

const todayIso = () => new Date().toISOString().slice(0, 10);

const findOrCreateSafe = async <T extends Model>(
    model: ModelStatic<T>,
    where: Record<string, unknown>,
    defaults: Record<string, unknown>
) => {
    const [row, created] = await model.findOrCreate({
        where: where as never,
        defaults: { ...where, ...defaults } as never,
    });
    return { row, created };
};

const ensureDefaults = async (date: string) => {
    await findOrCreateSafe(
        GlowPreferenceModel,
        { profile_key: "default" },
        {
            locale: "EN",
            is_dark: false,
            water_goal: 8,
            fitness_goal: 4,
            selected_day_id: "sat",
        }
    );

    await findOrCreateSafe(
        GlowDailyLogModel,
        { log_date: date },
        {
            water_glasses: 0,
            mood: "Okay",
            energy: 3,
        }
    );
};

const updateById = async <T extends Model>(
    model: ModelStatic<T>,
    id: string,
    patch: Record<string, unknown>,
    label: string
) => {
    const row = await model.findByPk(id);
    if (!row) throw new NotFoundError(`${label} not found`);
    await row.update(patch);
    return row.get({ plain: true });
};

const softDeleteById = async <T extends Model>(
    model: ModelStatic<T>,
    id: string,
    label: string
) => {
    const row = await model.findByPk(id);
    if (!row) throw new NotFoundError(`${label} not found`);
    await row.update({ deleted: true });
    return { id, deleted: true };
};

export const GlowTodayService = {
    getBootstrap: async (date = todayIso()) => {
        await ensureDefaults(date);

        const [pref, dailyLog, schedules, trackers, habits, reminders] = await Promise.all([
            GlowPreferenceModel.findOne({ where: { profile_key: "default" } }),
            GlowDailyLogModel.findOne({ where: { log_date: date } }),
            GlowScheduleModel.findAll({ where: { log_date: date }, order: [["sort_order", "ASC"], ["created_on", "ASC"]] }),
            GlowTrackerModel.findAll({ where: { log_date: date }, order: [["sort_order", "ASC"], ["created_on", "ASC"]] }),
            GlowHabitModel.findAll({ order: [["sort_order", "ASC"], ["created_on", "ASC"]] }),
            GlowReminderModel.findAll({ order: [["sort_order", "ASC"], ["created_on", "ASC"]] }),
        ]);

        const p = pref?.get({ plain: true }) as Record<string, unknown>;
        const d = dailyLog?.get({ plain: true }) as Record<string, unknown>;

        return {
            tabs: GLOW_TABS,
            weekDays: WEEK_DAYS,
            moodOptions: MOOD_OPTIONS,
            selectedDayId: p.selected_day_id ?? "sat",
            locale: p.locale ?? "EN",
            isDark: Boolean(p.is_dark),
            waterGoal: Number(p.water_goal ?? 8),
            fitnessGoal: Number(p.fitness_goal ?? 4),
            waterGlasses: Number(d.water_glasses ?? 0),
            mood: d.mood ?? "Okay",
            energy: Number(d.energy ?? 3),
            schedule: schedules.map((r) => {
                const v = r.get({ plain: true }) as Record<string, unknown>;
                return { id: v.id, time: v.time, title: v.title, subtitle: v.subtitle ?? undefined, done: Boolean(v.done) };
            }),
            trackers: trackers.map((r) => {
                const v = r.get({ plain: true }) as Record<string, unknown>;
                return { id: v.id, title: v.title, subtitle: v.subtitle ?? undefined, done: Boolean(v.done) };
            }),
            habits: habits.map((r) => {
                const v = r.get({ plain: true }) as Record<string, unknown>;
                return { id: v.id, title: v.title, done: Boolean(v.done), weekDots: v.week_dots };
            }),
            reminders: reminders.map((r) => {
                const v = r.get({ plain: true }) as Record<string, unknown>;
                return { id: v.id, title: v.title, done: Boolean(v.done) };
            }),
        };
    },

    updatePreferences: async (patch: Record<string, unknown>) => {
        const { row: pref, created } = await findOrCreateSafe(
            GlowPreferenceModel,
            { profile_key: "default" },
            patch
        );
        if (!created) {
            await pref.update(patch);
        }
        return pref.get({ plain: true });
    },

    upsertDailyLog: async (patch: Record<string, unknown>) => {
        const logDate = (patch.log_date as string | undefined) || todayIso();
        const { row, created } = await findOrCreateSafe(
            GlowDailyLogModel,
            { log_date: logDate },
            patch
        );
        if (!created) {
            await row.update(patch);
        }
        return row.get({ plain: true });
    },

    createSchedule: async (body: { log_date?: string; time: string; title: string; subtitle?: string }) => {
        const row = await GlowScheduleModel.create({
            log_date: body.log_date || todayIso(),
            time: body.time,
            title: body.title,
            subtitle: body.subtitle ?? null,
            done: false,
        });
        return row.get({ plain: true });
    },
    updateSchedule: (id: string, patch: Record<string, unknown>) =>
        updateById(GlowScheduleModel, id, patch, "Schedule"),
    deleteSchedule: (id: string) => softDeleteById(GlowScheduleModel, id, "Schedule"),

    createTracker: async (body: { log_date?: string; title: string; subtitle?: string }) => {
        const row = await GlowTrackerModel.create({
            log_date: body.log_date || todayIso(),
            title: body.title,
            subtitle: body.subtitle ?? null,
            done: false,
        });
        return row.get({ plain: true });
    },
    updateTracker: (id: string, patch: Record<string, unknown>) =>
        updateById(GlowTrackerModel, id, patch, "Tracker"),
    deleteTracker: (id: string) => softDeleteById(GlowTrackerModel, id, "Tracker"),

    createHabit: async (body: { title: string }) => {
        const row = await GlowHabitModel.create({
            title: body.title,
            done: false,
            week_dots: [false, false, false, false, false, false, false],
        });
        return row.get({ plain: true });
    },
    updateHabit: (id: string, patch: Record<string, unknown>) =>
        updateById(GlowHabitModel, id, patch, "Habit"),
    deleteHabit: (id: string) => softDeleteById(GlowHabitModel, id, "Habit"),

    createReminder: async (body: { title: string }) => {
        const row = await GlowReminderModel.create({
            title: body.title,
            done: false,
        });
        return row.get({ plain: true });
    },
    updateReminder: (id: string, patch: Record<string, unknown>) =>
        updateById(GlowReminderModel, id, patch, "Reminder"),
    deleteReminder: (id: string) => softDeleteById(GlowReminderModel, id, "Reminder"),
};
