import { Hono } from "hono";
import type { MiddlewareHandler } from "hono";

export type ModuleRouteConfig = {
    prefix: string;
    router: Hono;
};

export const defineModuleRoutes = (
    prefix: string,
    register: (router: Hono) => void,
    middlewares: MiddlewareHandler[] = []
): ModuleRouteConfig => {
    const router = new Hono();
    for (const mw of middlewares) {
        router.use("*", mw);
    }
    register(router);
    return { prefix, router };
};
