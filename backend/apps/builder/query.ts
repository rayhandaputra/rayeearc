import type { PaginationQuery } from "./types";

export const parsePagination = (
    query: Record<string, string | undefined>,
    defaults = { page: 1, limit: 20, maxLimit: 100 }
): PaginationQuery => {
    const rawPage = Number(query.page ?? defaults.page);
    const rawLimit = Number(query.limit ?? defaults.limit);

    const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : defaults.page;
    const limit =
        Number.isFinite(rawLimit) && rawLimit > 0
            ? Math.min(Math.floor(rawLimit), defaults.maxLimit)
            : defaults.limit;

    return {
        page,
        limit,
        offset: (page - 1) * limit,
    };
};
