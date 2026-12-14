import { defineEndpoint, HttpStatusCode } from "../../builder";
import {
    CreateRoutineSchema,
    CreateStepSchema,
    IdParamSchema,
    UpdateStepSchema,
} from "./constant";
import { GlowSelfCareService } from "./service";

export const listSelfCareRoutines = defineEndpoint({
    run: () => GlowSelfCareService.listRoutines(),
});

export const createSelfCareRoutine = defineEndpoint({
    body: CreateRoutineSchema,
    status: HttpStatusCode.CREATED,
    run: ({ body }) => GlowSelfCareService.createRoutine(body),
});

export const deleteSelfCareRoutine = defineEndpoint({
    params: IdParamSchema,
    run: ({ params }) => GlowSelfCareService.deleteRoutine(params.id),
});

export const createSelfCareStep = defineEndpoint({
    body: CreateStepSchema,
    status: HttpStatusCode.CREATED,
    run: ({ body }) => GlowSelfCareService.createStep(body),
});

export const updateSelfCareStep = defineEndpoint({
    params: IdParamSchema,
    body: UpdateStepSchema,
    run: ({ params, body }) => GlowSelfCareService.updateStep(params.id, body),
});

export const deleteSelfCareStep = defineEndpoint({
    params: IdParamSchema,
    run: ({ params }) => GlowSelfCareService.deleteStep(params.id),
});
