import { defineEndpoint, HttpStatusCode } from "../../builder";
import {
    CreateGroceryItemSchema,
    CreateGroceryListSchema,
    IdParamSchema,
    UpdateGroceryItemSchema,
    UpsertMealPlanSchema,
} from "./constant";
import { GlowGroceriesService } from "./service";

export const listGroceries = defineEndpoint({
    run: () => GlowGroceriesService.listAll(),
});

export const createGroceryList = defineEndpoint({
    body: CreateGroceryListSchema,
    status: HttpStatusCode.CREATED,
    run: ({ body }) => GlowGroceriesService.createList(body),
});

export const deleteGroceryList = defineEndpoint({
    params: IdParamSchema,
    run: ({ params }) => GlowGroceriesService.deleteList(params.id),
});

export const createGroceryItem = defineEndpoint({
    body: CreateGroceryItemSchema,
    status: HttpStatusCode.CREATED,
    run: ({ body }) => GlowGroceriesService.createItem(body),
});

export const updateGroceryItem = defineEndpoint({
    params: IdParamSchema,
    body: UpdateGroceryItemSchema,
    run: ({ params, body }) => GlowGroceriesService.updateItem(params.id, body),
});

export const deleteGroceryItem = defineEndpoint({
    params: IdParamSchema,
    run: ({ params }) => GlowGroceriesService.deleteItem(params.id),
});

export const upsertMealPlan = defineEndpoint({
    body: UpsertMealPlanSchema,
    run: ({ body }) => GlowGroceriesService.upsertMealPlan(body),
});
