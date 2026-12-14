import { defineModuleRoutes } from "../../builder";
import { GLOW_MONEY_PREFIX } from "./constant";
import {
    createBill,
    createExpense,
    createIncome,
    deleteBill,
    deleteExpense,
    deleteIncome,
    getMoneySummary,
    updateBill,
} from "./handler";

export const glowMoneyRoutes = defineModuleRoutes(GLOW_MONEY_PREFIX, (r) => {
    r.get("/summary", getMoneySummary);
    r.post("/expenses", createExpense);
    r.delete("/expenses/:id", deleteExpense);
    r.post("/bills", createBill);
    r.patch("/bills/:id", updateBill);
    r.delete("/bills/:id", deleteBill);
    r.post("/incomes", createIncome);
    r.delete("/incomes/:id", deleteIncome);
});
