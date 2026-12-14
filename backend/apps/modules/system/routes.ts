import { defineModuleRoutes } from "../../builder";
import { SYSTEM_PATHS } from "./constant";
import { getHealth, getWelcome } from "./handler";

export const systemRoutes = defineModuleRoutes("/", (r) => {
    r.get(SYSTEM_PATHS.ROOT, getWelcome);
    r.get(SYSTEM_PATHS.HEALTH, getHealth);
});
