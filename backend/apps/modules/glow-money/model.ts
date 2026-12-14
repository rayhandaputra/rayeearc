import { DataTypes, Model } from "sequelize";
import { SequelizeConnection } from "../../core/database/connection";
import { baseColumns, baseModelOptions } from "../../core/database/base-model";

export class GlowMoneyExpenseModel extends Model {}
GlowMoneyExpenseModel.init(
    {
        ...baseColumns(),
        amount: { type: DataTypes.DECIMAL(14, 2), allowNull: false },
        note: { type: DataTypes.TEXT, allowNull: true },
        expense_date: { type: DataTypes.DATEONLY, allowNull: false },
        category: { type: DataTypes.STRING(24), allowNull: false },
    },
    baseModelOptions(SequelizeConnection.main, "glow_money_expenses")
);

export class GlowMoneyBillModel extends Model {}
GlowMoneyBillModel.init(
    {
        ...baseColumns(),
        title: { type: DataTypes.STRING(255), allowNull: false },
        amount: { type: DataTypes.DECIMAL(14, 2), allowNull: false },
        category: { type: DataTypes.STRING(24), allowNull: false },
        due_date: { type: DataTypes.DATEONLY, allowNull: false },
        is_paid: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    baseModelOptions(SequelizeConnection.main, "glow_money_bills")
);

export class GlowMoneyIncomeModel extends Model {}
GlowMoneyIncomeModel.init(
    {
        ...baseColumns(),
        source: { type: DataTypes.STRING(255), allowNull: false },
        amount: { type: DataTypes.DECIMAL(14, 2), allowNull: false },
        income_date: { type: DataTypes.DATEONLY, allowNull: false },
    },
    baseModelOptions(SequelizeConnection.main, "glow_money_incomes")
);
