import { DataTypes, Model } from "sequelize";
import { SequelizeConnection } from "../../core/database/connection";
import { baseColumns, baseModelOptions } from "../../core/database/base-model";

export class GlowGroceryListModel extends Model {}
GlowGroceryListModel.init(
    {
        ...baseColumns(),
        title: { type: DataTypes.STRING(255), allowNull: false },
        subtitle: { type: DataTypes.STRING(255), allowNull: true },
        sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    baseModelOptions(SequelizeConnection.main, "glow_grocery_lists")
);

export class GlowGroceryItemModel extends Model {}
GlowGroceryItemModel.init(
    {
        ...baseColumns(),
        list_id: { type: DataTypes.STRING(26), allowNull: false },
        name: { type: DataTypes.STRING(255), allowNull: false },
        qty: { type: DataTypes.STRING(64), allowNull: true },
        done: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    baseModelOptions(SequelizeConnection.main, "glow_grocery_items")
);

export class GlowMealPlanModel extends Model {}
GlowMealPlanModel.init(
    {
        ...baseColumns(),
        plan_date: { type: DataTypes.DATEONLY, allowNull: false },
        first_meal: { type: DataTypes.TEXT, allowNull: true },
        lunch: { type: DataTypes.TEXT, allowNull: true },
        dinner: { type: DataTypes.TEXT, allowNull: true },
        extras: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
    },
    baseModelOptions(SequelizeConnection.main, "glow_meal_plans")
);

GlowGroceryListModel.hasMany(GlowGroceryItemModel, {
    foreignKey: "list_id",
    as: "items",
});
GlowGroceryItemModel.belongsTo(GlowGroceryListModel, {
    foreignKey: "list_id",
    as: "list",
});
