import { defineModuleRoutes } from "../../builder";
import { GLOW_GROCERIES_PREFIX } from "./constant";
import {
    createGroceryItem,
    createGroceryList,
    deleteGroceryItem,
    deleteGroceryList,
    listGroceries,
    updateGroceryItem,
    upsertMealPlan,
} from "./handler";

export const glowGroceriesRoutes = defineModuleRoutes(GLOW_GROCERIES_PREFIX, (r) => {
    r.get("/", listGroceries);
    r.post("/lists", createGroceryList);
    r.delete("/lists/:id", deleteGroceryList);
    r.post("/items", createGroceryItem);
    r.patch("/items/:id", updateGroceryItem);
    r.delete("/items/:id", deleteGroceryItem);
    r.put("/meals", upsertMealPlan);
});
