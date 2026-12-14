import { defineModuleRoutes } from "../../builder";
import { GLOW_SELF_CARE_PREFIX } from "./constant";
import {
    createSelfCareRoutine,
    createSelfCareStep,
    deleteSelfCareRoutine,
    deleteSelfCareStep,
    listSelfCareRoutines,
    updateSelfCareStep,
} from "./handler";

export const glowSelfCareRoutes = defineModuleRoutes(GLOW_SELF_CARE_PREFIX, (r) => {
    r.get("/routines", listSelfCareRoutines);
    r.post("/routines", createSelfCareRoutine);
    r.delete("/routines/:id", deleteSelfCareRoutine);
    r.post("/steps", createSelfCareStep);
    r.patch("/steps/:id", updateSelfCareStep);
    r.delete("/steps/:id", deleteSelfCareStep);
});
