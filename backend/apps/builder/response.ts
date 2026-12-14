import { CONFIG } from "../config";
import type { ApiResponse, PaginationQuery } from "./types";

export const buildResponse = <T = unknown>({
    status = "success",
    error_message = null,
    data = null,
    meta,
}: {
    status?: "success" | "error";
    error_message?: string | null;
    data?: T | null;
    meta?: Record<string, unknown>;
}): ApiResponse<T> => {
    const payload: ApiResponse<T> = {
        status,
        error_message,
        data,
        version: CONFIG.version,
    };
    if (meta) payload.meta = meta;
    return payload;
};

export const ok = <T>(data: T, meta?: Record<string, unknown>) =>
    buildResponse<T>({ status: "success", data, meta });

export const paginated = <T>(items: T[], total: number, pagination: PaginationQuery) =>
    buildResponse<T[]>({
        status: "success",
        data: items,
        meta: {
            page: pagination.page,
            limit: pagination.limit,
            total,
            total_pages: Math.ceil(total / Math.max(pagination.limit, 1)),
        },
    });

export const fail = (error_message: string, details?: unknown) =>
    buildResponse({
        status: "error",
        error_message,
        data: details ?? null,
    });

export const ErrorCatch = ({
    error,
    code,
    path,
    method,
}: {
    error: unknown;
    code: number;
    path?: string;
    method?: string;
}) => {
    const prefix = method && path ? `[${method} ${path}]` : "[API]";
    console.error(`${prefix} Error ${code}:`, error);
};
