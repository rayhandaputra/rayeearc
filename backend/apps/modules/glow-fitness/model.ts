import { DataTypes, Model } from "sequelize";
import { SequelizeConnection } from "../../core/database/connection";
import { baseColumns, baseModelOptions } from "../../core/database/base-model";

export class GlowFitnessWorkoutModel extends Model {}
GlowFitnessWorkoutModel.init(
    {
        ...baseColumns(),
        workout_date: { type: DataTypes.DATEONLY, allowNull: false },
        activity: { type: DataTypes.STRING(255), allowNull: false },
        time: { type: DataTypes.STRING(16), allowNull: false },
        length_min: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 30 },
        note: { type: DataTypes.TEXT, allowNull: true },
        done: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    baseModelOptions(SequelizeConnection.main, "glow_fitness_workouts")
);
