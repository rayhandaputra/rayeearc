import { defineModuleRoutes } from "../../builder";
import { GLOW_TODAY_PREFIX } from "./constant";
import {
    createHabit,
    createReminder,
    createSchedule,
    createTracker,
    deleteHabit,
    deleteReminder,
    deleteSchedule,
    deleteTracker,
    updateHabit,
    updatePreferences,
    updateReminder,
    updateSchedule,
    updateTracker,
    upsertDailyLog,
} from "./handler";

export const glowTodayRoutes = defineModuleRoutes(GLOW_TODAY_PREFIX, (r) => {
    r.patch("/today/preferences", updatePreferences);
    r.patch("/today/daily-log", upsertDailyLog);

    r.post("/today/schedules", createSchedule);
    r.patch("/today/schedules/:id", updateSchedule);
    r.delete("/today/schedules/:id", deleteSchedule);

    r.post("/today/trackers", createTracker);
    r.patch("/today/trackers/:id", updateTracker);
    r.delete("/today/trackers/:id", deleteTracker);

    r.post("/today/habits", createHabit);
    r.patch("/today/habits/:id", updateHabit);
    r.delete("/today/habits/:id", deleteHabit);

    r.post("/today/reminders", createReminder);
    r.patch("/today/reminders/:id", updateReminder);
    r.delete("/today/reminders/:id", deleteReminder);
});
