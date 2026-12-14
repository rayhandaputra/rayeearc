import { softDeleteRecordById, updateRecordById } from "../../shared";
import { GlowMoneyBillModel, GlowMoneyExpenseModel, GlowMoneyIncomeModel } from "./model";

export const GlowMoneyService = {
    summary: async () => {
        const [expenses, bills, incomes] = await Promise.all([
            GlowMoneyExpenseModel.findAll({ order: [["expense_date", "DESC"], ["created_on", "DESC"]] }),
            GlowMoneyBillModel.findAll({ order: [["due_date", "ASC"], ["created_on", "ASC"]] }),
            GlowMoneyIncomeModel.findAll({ order: [["income_date", "DESC"], ["created_on", "DESC"]] }),
        ]);

        return {
            expenses: expenses.map((r) => r.get({ plain: true })),
            bills: bills.map((r) => r.get({ plain: true })),
            incomes: incomes.map((r) => r.get({ plain: true })),
        };
    },

    createExpense: async (body: {
        amount: number;
        note?: string;
        expense_date: string;
        category: string;
    }) => {
        const row = await GlowMoneyExpenseModel.create({
            amount: body.amount,
            note: body.note ?? null,
            expense_date: body.expense_date,
            category: body.category,
        });
        return row.get({ plain: true });
    },
    deleteExpense: (id: string) => softDeleteRecordById(GlowMoneyExpenseModel, id, "Expense"),

    createBill: async (body: {
        title: string;
        amount: number;
        category: string;
        due_date: string;
    }) => {
        const row = await GlowMoneyBillModel.create({
            title: body.title,
            amount: body.amount,
            category: body.category,
            due_date: body.due_date,
            is_paid: false,
        });
        return row.get({ plain: true });
    },
    updateBill: (id: string, patch: Record<string, unknown>) =>
        updateRecordById(GlowMoneyBillModel, id, patch, "Bill"),
    deleteBill: (id: string) => softDeleteRecordById(GlowMoneyBillModel, id, "Bill"),

    createIncome: async (body: { source: string; amount: number; income_date: string }) => {
        const row = await GlowMoneyIncomeModel.create({
            source: body.source,
            amount: body.amount,
            income_date: body.income_date,
        });
        return row.get({ plain: true });
    },
    deleteIncome: (id: string) => softDeleteRecordById(GlowMoneyIncomeModel, id, "Income"),
};
