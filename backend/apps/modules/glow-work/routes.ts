import { defineModuleRoutes } from "../../builder";
import { GLOW_WORK_PREFIX } from "./constant";
import {
    createWorkTask,
    deleteWorkTask,
    listWorkTasks,
    moveAllCarriedToToday,
    updateWorkTask,
} from "./handler";

export const glowWorkRoutes = defineModuleRoutes(GLOW_WORK_PREFIX, (r) => {
    r.get("/tasks", listWorkTasks);
    r.post("/tasks", createWorkTask);
    r.post("/tasks/move-carried", moveAllCarriedToToday);
    r.patch("/tasks/:id", updateWorkTask);
    r.delete("/tasks/:id", deleteWorkTask);
});
