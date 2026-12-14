import { DataTypes, Model } from "sequelize";
import { SequelizeConnection } from "../../core/database/connection";
import { baseColumns, baseModelOptions } from "../../core/database/base-model";

export class GlowSelfCareRoutineModel extends Model {}
GlowSelfCareRoutineModel.init(
    {
        ...baseColumns(),
        title: { type: DataTypes.STRING(255), allowNull: false },
        sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    baseModelOptions(SequelizeConnection.main, "glow_self_care_routines")
);

export class GlowSelfCareStepModel extends Model {}
GlowSelfCareStepModel.init(
    {
        ...baseColumns(),
        routine_id: { type: DataTypes.STRING(26), allowNull: false },
        title: { type: DataTypes.STRING(255), allowNull: false },
        note: { type: DataTypes.TEXT, allowNull: true },
        to_buy: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        done_on: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
        sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    baseModelOptions(SequelizeConnection.main, "glow_self_care_steps")
);

GlowSelfCareRoutineModel.hasMany(GlowSelfCareStepModel, {
    foreignKey: "routine_id",
    as: "steps",
});
GlowSelfCareStepModel.belongsTo(GlowSelfCareRoutineModel, {
    foreignKey: "routine_id",
    as: "routine",
});
