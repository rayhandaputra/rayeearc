import { cors } from "hono/cors";
import { logger } from "hono/logger";

export const coreMiddlewares = () => [
    logger(),
    cors({
        origin: (origin) => origin || "*",
        credentials: true,
        allowMethods: ["GET", "POST", "PATCH", "DELETE", "PUT", "OPTIONS"],
        allowHeaders: [
            "X-App-ID",
            "X-App-Key",
            "X-App-Secret",
            "X-Session",
            "X-Token",
            "Content-Type",
            "Accept",
            "Authorization",
        ],
        exposeHeaders: ["Content-Length"],
        maxAge: 600,
    }),
];
