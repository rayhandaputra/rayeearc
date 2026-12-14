import { DataTypes, Model } from "sequelize";
import { SequelizeConnection } from "../../core/database/connection";
import { baseColumns, baseModelOptions } from "../../core/database/base-model";

export class GlowPreferenceModel extends Model {}
GlowPreferenceModel.init(
    {
        ...baseColumns(),
        profile_key: { type: DataTypes.STRING(32), allowNull: false, defaultValue: "default" },
        locale: { type: DataTypes.STRING(4), allowNull: false, defaultValue: "EN" },
        is_dark: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        water_goal: { type: DataTypes.SMALLINT, allowNull: false, defaultValue: 8 },
        fitness_goal: { type: DataTypes.SMALLINT, allowNull: false, defaultValue: 4 },
        selected_day_id: { type: DataTypes.STRING(8), allowNull: false, defaultValue: "sat" },
    },
    baseModelOptions(SequelizeConnection.main, "glow_preferences")
);

export class GlowDailyLogModel extends Model {}
GlowDailyLogModel.init(
    {
        ...baseColumns(),
        log_date: { type: DataTypes.DATEONLY, allowNull: false },
        water_glasses: { type: DataTypes.SMALLINT, allowNull: false, defaultValue: 0 },
        mood: { type: DataTypes.STRING(16), allowNull: false, defaultValue: "Okay" },
        energy: { type: DataTypes.SMALLINT, allowNull: false, defaultValue: 3 },
        self_care_day_tag: { type: DataTypes.STRING(64), allowNull: true },
    },
    baseModelOptions(SequelizeConnection.main, "glow_daily_logs")
);

export class GlowScheduleModel extends Model {}
GlowScheduleModel.init(
    {
        ...baseColumns(),
        log_date: { type: DataTypes.DATEONLY, allowNull: false },
        time: { type: DataTypes.STRING(16), allowNull: false },
        title: { type: DataTypes.STRING(255), allowNull: false },
        subtitle: { type: DataTypes.STRING(255), allowNull: true },
        done: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    baseModelOptions(SequelizeConnection.main, "glow_schedules")
);

export class GlowTrackerModel extends Model {}
GlowTrackerModel.init(
    {
        ...baseColumns(),
        log_date: { type: DataTypes.DATEONLY, allowNull: false },
        title: { type: DataTypes.STRING(255), allowNull: false },
        subtitle: { type: DataTypes.STRING(255), allowNull: true },
        done: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    baseModelOptions(SequelizeConnection.main, "glow_trackers")
);

export class GlowHabitModel extends Model {}
GlowHabitModel.init(
    {
        ...baseColumns(),
        title: { type: DataTypes.STRING(255), allowNull: false },
        done: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        week_dots: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: [false, false, false, false, false, false, false],
        },
        sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    baseModelOptions(SequelizeConnection.main, "glow_habits")
);

export class GlowReminderModel extends Model {}
GlowReminderModel.init(
    {
        ...baseColumns(),
        title: { type: DataTypes.STRING(255), allowNull: false },
        done: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    baseModelOptions(SequelizeConnection.main, "glow_reminders")
);
