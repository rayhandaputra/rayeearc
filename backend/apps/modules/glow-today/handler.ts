import { defineEndpoint, HttpStatusCode } from "../../builder";
import {
    CreateHabitSchema,
    CreateReminderSchema,
    CreateScheduleSchema,
    CreateTrackerSchema,
    IdParamSchema,
    UpdateHabitSchema,
    UpdatePreferenceSchema,
    UpdateReminderSchema,
    UpdateScheduleSchema,
    UpdateTrackerSchema,
    UpsertDailyLogSchema,
} from "./constant";
import { GlowTodayService } from "./service";

export const getBootstrap = defineEndpoint({
    run: ({ query }) => GlowTodayService.getBootstrap(query.date),
});

export const updatePreferences = defineEndpoint({
    body: UpdatePreferenceSchema,
    run: ({ body }) => GlowTodayService.updatePreferences(body),
});

export const upsertDailyLog = defineEndpoint({
    body: UpsertDailyLogSchema,
    run: ({ body }) => GlowTodayService.upsertDailyLog(body),
});

export const createSchedule = defineEndpoint({
    body: CreateScheduleSchema,
    status: HttpStatusCode.CREATED,
    run: ({ body }) => GlowTodayService.createSchedule(body),
});

export const updateSchedule = defineEndpoint({
    params: IdParamSchema,
    body: UpdateScheduleSchema,
    run: ({ params, body }) => GlowTodayService.updateSchedule(params.id, body),
});

export const deleteSchedule = defineEndpoint({
    params: IdParamSchema,
    run: ({ params }) => GlowTodayService.deleteSchedule(params.id),
});

export const createTracker = defineEndpoint({
    body: CreateTrackerSchema,
    status: HttpStatusCode.CREATED,
    run: ({ body }) => GlowTodayService.createTracker(body),
});

export const updateTracker = defineEndpoint({
    params: IdParamSchema,
    body: UpdateTrackerSchema,
    run: ({ params, body }) => GlowTodayService.updateTracker(params.id, body),
});

export const deleteTracker = defineEndpoint({
    params: IdParamSchema,
    run: ({ params }) => GlowTodayService.deleteTracker(params.id),
});

export const createHabit = defineEndpoint({
    body: CreateHabitSchema,
    status: HttpStatusCode.CREATED,
    run: ({ body }) => GlowTodayService.createHabit(body),
});

export const updateHabit = defineEndpoint({
    params: IdParamSchema,
    body: UpdateHabitSchema,
    run: ({ params, body }) => GlowTodayService.updateHabit(params.id, body),
});

export const deleteHabit = defineEndpoint({
    params: IdParamSchema,
    run: ({ params }) => GlowTodayService.deleteHabit(params.id),
});

export const createReminder = defineEndpoint({
    body: CreateReminderSchema,
    status: HttpStatusCode.CREATED,
    run: ({ body }) => GlowTodayService.createReminder(body),
});

export const updateReminder = defineEndpoint({
    params: IdParamSchema,
    body: UpdateReminderSchema,
    run: ({ params, body }) => GlowTodayService.updateReminder(params.id, body),
});

export const deleteReminder = defineEndpoint({
    params: IdParamSchema,
    run: ({ params }) => GlowTodayService.deleteReminder(params.id),
});
