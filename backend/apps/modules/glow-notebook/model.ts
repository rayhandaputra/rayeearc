import { DataTypes, Model } from "sequelize";
import { SequelizeConnection } from "../../core/database/connection";
import { baseColumns, baseModelOptions } from "../../core/database/base-model";

export class GlowNotebookPageModel extends Model {}
GlowNotebookPageModel.init(
    {
        ...baseColumns(),
        category: { type: DataTypes.STRING(64), allowNull: false, defaultValue: "General" },
        title: { type: DataTypes.STRING(255), allowNull: false },
        content: { type: DataTypes.TEXT, allowNull: false, defaultValue: "" },
    },
    baseModelOptions(SequelizeConnection.main, "glow_notebook_pages")
);
