import { defineEndpoint, HttpStatusCode } from "../../builder";
import {
    CreateBillSchema,
    CreateExpenseSchema,
    CreateIncomeSchema,
    IdParamSchema,
    UpdateBillSchema,
} from "./constant";
import { GlowMoneyService } from "./service";

export const getMoneySummary = defineEndpoint({
    run: () => GlowMoneyService.summary(),
});

export const createExpense = defineEndpoint({
    body: CreateExpenseSchema,
    status: HttpStatusCode.CREATED,
    run: ({ body }) => GlowMoneyService.createExpense(body),
});

export const deleteExpense = defineEndpoint({
    params: IdParamSchema,
    run: ({ params }) => GlowMoneyService.deleteExpense(params.id),
});

export const createBill = defineEndpoint({
    body: CreateBillSchema,
    status: HttpStatusCode.CREATED,
    run: ({ body }) => GlowMoneyService.createBill(body),
});

export const updateBill = defineEndpoint({
    params: IdParamSchema,
    body: UpdateBillSchema,
    run: ({ params, body }) => GlowMoneyService.updateBill(params.id, body),
});

export const deleteBill = defineEndpoint({
    params: IdParamSchema,
    run: ({ params }) => GlowMoneyService.deleteBill(params.id),
});

export const createIncome = defineEndpoint({
    body: CreateIncomeSchema,
    status: HttpStatusCode.CREATED,
    run: ({ body }) => GlowMoneyService.createIncome(body),
});

export const deleteIncome = defineEndpoint({
    params: IdParamSchema,
    run: ({ params }) => GlowMoneyService.deleteIncome(params.id),
});
