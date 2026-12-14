import { DataTypes, Model } from "sequelize";
import { SequelizeConnection } from "../../core/database/connection";
import { baseColumns, baseModelOptions } from "../../core/database/base-model";

export class GlowWorkTaskModel extends Model {}
GlowWorkTaskModel.init(
    {
        ...baseColumns(),
        bucket: { type: DataTypes.STRING(24), allowNull: false, defaultValue: "agenda" },
        title: { type: DataTypes.STRING(255), allowNull: false },
        subtitle: { type: DataTypes.STRING(255), allowNull: true },
        time: { type: DataTypes.STRING(16), allowNull: true },
        done: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        dot_color: { type: DataTypes.STRING(16), allowNull: false, defaultValue: "#d97736" },
        priority: { type: DataTypes.STRING(16), allowNull: false, defaultValue: "none" },
        due_date: { type: DataTypes.DATEONLY, allowNull: true },
        sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    baseModelOptions(SequelizeConnection.main, "glow_work_tasks")
);
