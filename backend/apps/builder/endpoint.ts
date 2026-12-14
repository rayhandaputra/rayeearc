import type { Context, Handler } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { ZodError, type z } from "zod";
import { AppError, BadRequestError, ForbiddenError } from "./errors";
import HttpStatusCode from "./http-status";
import { ErrorCatch, fail, ok } from "./response";
import type { EndpointConfig, EndpointUser } from "./types";

const isApiEnvelope = (val: unknown): boolean =>
    typeof val === "object" &&
    val !== null &&
    "status" in val &&
    "version" in val &&
    "data" in val;

const checkPermission = (user: EndpointUser | null, required?: string | string[]) => {
    if (!required) return;
    const needed = Array.isArray(required) ? required : [required];
    const owned = user?.permissions ?? [];
    const allowed = needed.some((perm) => owned.includes(perm));
    if (!allowed) {
        throw new ForbiddenError("Insufficient permissions");
    }
};

export const handleEndpointError = (c: Context, error: unknown) => {
    if (error instanceof ZodError) {
        return c.json(
            fail("Validation error", error.flatten()),
            HttpStatusCode.BAD_REQUEST as ContentfulStatusCode
        );
    }

    if (error instanceof AppError) {
        return c.json(
            fail(error.message, error.details),
            error.statusCode as ContentfulStatusCode
        );
    }

    ErrorCatch({
        error,
        code: HttpStatusCode.INTERNAL_SERVER_ERROR,
        method: c.req.method,
        path: c.req.path,
    });

    return c.json(
        fail("Internal server error"),
        HttpStatusCode.INTERNAL_SERVER_ERROR as ContentfulStatusCode
    );
};

export const defineEndpoint = <
    TBodySchema extends z.ZodTypeAny | undefined = undefined,
    TQuerySchema extends z.ZodTypeAny | undefined = undefined,
    TParamsSchema extends z.ZodTypeAny | undefined = undefined,
    TResult = unknown,
>(
    config: EndpointConfig<TBodySchema, TQuerySchema, TParamsSchema, TResult>
): Handler => {
    return async (c) => {
        try {
            const user = (c.get("user") as EndpointUser | undefined) ?? null;
            checkPermission(user, config.can);

            let parsedBody: unknown = undefined;
            if (config.body) {
                let rawBody: unknown;
                try {
                    rawBody = await c.req.json();
                } catch {
                    throw new BadRequestError("Invalid JSON request body");
                }
                parsedBody = config.body.parse(rawBody);
            }

            const rawQuery = c.req.query();
            const parsedQuery = config.query ? config.query.parse(rawQuery) : rawQuery;

            const rawParams = c.req.param();
            const parsedParams = config.params ? config.params.parse(rawParams) : rawParams;

            const result = await config.run({
                c,
                body: parsedBody as never,
                query: parsedQuery as never,
                params: parsedParams as never,
                user,
            });

            const status = (config.status ?? HttpStatusCode.OK) as ContentfulStatusCode;
            const payload = isApiEnvelope(result) ? result : ok(result);
            return c.json(payload, status);
        } catch (error) {
            return handleEndpointError(c, error);
        }
    };
};
