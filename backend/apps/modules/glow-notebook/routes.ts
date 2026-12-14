import { defineModuleRoutes } from "../../builder";
import { GLOW_NOTEBOOK_PREFIX } from "./constant";
import {
    createNotebookPage,
    deleteNotebookPage,
    listNotebookPages,
    updateNotebookPage,
} from "./handler";

export const glowNotebookRoutes = defineModuleRoutes(GLOW_NOTEBOOK_PREFIX, (r) => {
    r.get("/pages", listNotebookPages);
    r.post("/pages", createNotebookPage);
    r.patch("/pages/:id", updateNotebookPage);
    r.delete("/pages/:id", deleteNotebookPage);
});
