import { NotFoundError } from "../../builder";
import { softDeleteRecordById, updateRecordById } from "../../shared";
import { GlowGroceryItemModel, GlowGroceryListModel, GlowMealPlanModel } from "./model";

export const GlowGroceriesService = {
    listAll: async () => {
        const [lists, meals] = await Promise.all([
            GlowGroceryListModel.findAll({
                include: [{ model: GlowGroceryItemModel, as: "items", required: false }],
                order: [
                    ["sort_order", "ASC"],
                    ["created_on", "ASC"],
                    [{ model: GlowGroceryItemModel, as: "items" }, "sort_order", "ASC"],
                    [{ model: GlowGroceryItemModel, as: "items" }, "created_on", "ASC"],
                ],
            }),
            GlowMealPlanModel.findAll({ order: [["plan_date", "ASC"]] }),
        ]);

        return {
            lists: lists.map((l) => l.get({ plain: true })),
            meals: meals.map((m) => m.get({ plain: true })),
        };
    },

    createList: async (body: { title: string; subtitle?: string }) => {
        const row = await GlowGroceryListModel.create({
            title: body.title,
            subtitle: body.subtitle ?? null,
        });
        return { ...row.get({ plain: true }), items: [] };
    },

    deleteList: (id: string) => softDeleteRecordById(GlowGroceryListModel, id, "Grocery list"),

    createItem: async (body: { list_id: string; name: string; qty?: string }) => {
        const list = await GlowGroceryListModel.findByPk(body.list_id);
        if (!list) throw new NotFoundError("Grocery list not found");
        const row = await GlowGroceryItemModel.create({
            list_id: body.list_id,
            name: body.name,
            qty: body.qty ?? null,
            done: false,
        });
        return row.get({ plain: true });
    },

    updateItem: (id: string, patch: Record<string, unknown>) =>
        updateRecordById(GlowGroceryItemModel, id, patch, "Grocery item"),

    deleteItem: (id: string) => softDeleteRecordById(GlowGroceryItemModel, id, "Grocery item"),

    upsertMealPlan: async (body: {
        plan_date: string;
        first_meal?: string | null;
        lunch?: string | null;
        dinner?: string | null;
        extras?: string[];
    }) => {
        let row = await GlowMealPlanModel.findOne({ where: { plan_date: body.plan_date } });
        if (!row) {
            row = await GlowMealPlanModel.create({
                plan_date: body.plan_date,
                first_meal: body.first_meal ?? null,
                lunch: body.lunch ?? null,
                dinner: body.dinner ?? null,
                extras: body.extras ?? [],
            });
        } else {
            await row.update(body);
        }
        return row.get({ plain: true });
    },
};
