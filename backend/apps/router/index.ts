import { Hono } from "hono";
import type { BlankEnv, BlankSchema } from "hono/types";
import { HttpStatusCode, fail, handleEndpointError, type ModuleRouteConfig } from "../builder";
import { coreMiddlewares } from "../core";
import { glowCalendarRoutes } from "../modules/glow-calendar/routes";
import { glowFitnessRoutes } from "../modules/glow-fitness/routes";
import { glowGroceriesRoutes } from "../modules/glow-groceries/routes";
import { glowMoneyRoutes } from "../modules/glow-money/routes";
import { glowNotebookRoutes } from "../modules/glow-notebook/routes";
import { glowSelfCareRoutes } from "../modules/glow-self-care/routes";
import { glowTodayRoutes } from "../modules/glow-today/routes";
import { glowWorkRoutes } from "../modules/glow-work/routes";
import { invitationRoutes } from "../modules/invitations/routes";
import { systemRoutes } from "../modules/system/routes";
import { getGlowBootstrap } from "./glow-bootstrap";

const MODULES: ModuleRouteConfig[] = [
    systemRoutes,
    invitationRoutes,
    glowTodayRoutes,
    glowWorkRoutes,
    glowCalendarRoutes,
    glowGroceriesRoutes,
    glowSelfCareRoutes,
    glowFitnessRoutes,
    glowNotebookRoutes,
    glowMoneyRoutes,
];

export const Router = (app: Hono<BlankEnv, BlankSchema, "/">) => {
    for (const mw of coreMiddlewares()) {
        app.use("*", mw);
    }

    app.get("/glow/bootstrap", getGlowBootstrap);

    for (const mod of MODULES) {
        app.route(mod.prefix, mod.router);
    }

    app.notFound((c) => c.json(fail("Route not found"), HttpStatusCode.NOT_FOUND));
    app.onError((err, c) => handleEndpointError(c, err));
};
