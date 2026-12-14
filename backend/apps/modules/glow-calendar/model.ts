import { DataTypes, Model } from "sequelize";
import { SequelizeConnection } from "../../core/database/connection";
import { baseColumns, baseModelOptions } from "../../core/database/base-model";

export class GlowCalendarEventModel extends Model {}
GlowCalendarEventModel.init(
    {
        ...baseColumns(),
        event_date: { type: DataTypes.DATEONLY, allowNull: false },
        title: { type: DataTypes.STRING(255), allowNull: false },
        color: { type: DataTypes.STRING(16), allowNull: true },
    },
    baseModelOptions(SequelizeConnection.main, "glow_calendar_events")
);
