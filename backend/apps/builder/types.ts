import type { Context } from "hono";
import type { z } from "zod";

export type ApiResponse<T = unknown> = {
    status: "success" | "error";
    error_message: string | null;
    data: T | null;
    meta?: Record<string, unknown>;
    version: {
        code: string;
        name: string;
    };
};

export type PaginationQuery = {
    page: number;
    limit: number;
    offset: number;
};

export type EndpointUser = {
    id?: string | number;
    permissions?: string[];
    [key: string]: unknown;
};

export type EndpointContext<TBody = unknown, TQuery = unknown, TParams = Record<string, string>> = {
    c: Context;
    body: TBody;
    query: TQuery;
    params: TParams;
    user: EndpointUser | null;
};

export type EndpointConfig<
    TBodySchema extends z.ZodTypeAny | undefined = undefined,
    TQuerySchema extends z.ZodTypeAny | undefined = undefined,
    TParamsSchema extends z.ZodTypeAny | undefined = undefined,
    TResult = unknown,
> = {
    body?: TBodySchema;
    query?: TQuerySchema;
    params?: TParamsSchema;
    can?: string | string[];
    status?: number;
    run: (
        ctx: EndpointContext<
            TBodySchema extends z.ZodTypeAny ? z.infer<TBodySchema> : unknown,
            TQuerySchema extends z.ZodTypeAny ? z.infer<TQuerySchema> : Record<string, string>,
            TParamsSchema extends z.ZodTypeAny ? z.infer<TParamsSchema> : Record<string, string>
        >
    ) => Promise<TResult> | TResult;
};
