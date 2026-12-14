import { defineEndpoint, HttpStatusCode } from "../../builder";
import { CreateWorkTaskSchema, IdParamSchema, UpdateWorkTaskSchema } from "./constant";
import { GlowWorkService } from "./service";

export const listWorkTasks = defineEndpoint({
    run: () => GlowWorkService.list(),
});

export const createWorkTask = defineEndpoint({
    body: CreateWorkTaskSchema,
    status: HttpStatusCode.CREATED,
    run: ({ body }) => GlowWorkService.create(body),
});

export const updateWorkTask = defineEndpoint({
    params: IdParamSchema,
    body: UpdateWorkTaskSchema,
    run: ({ params, body }) => GlowWorkService.update(params.id, body),
});

export const moveAllCarriedToToday = defineEndpoint({
    run: () => GlowWorkService.moveAllCarriedToToday(),
});

export const deleteWorkTask = defineEndpoint({
    params: IdParamSchema,
    run: ({ params }) => GlowWorkService.remove(params.id),
});
