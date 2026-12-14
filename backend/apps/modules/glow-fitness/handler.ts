import { defineEndpoint, HttpStatusCode } from "../../builder";
import { CreateWorkoutSchema, IdParamSchema, UpdateWorkoutSchema } from "./constant";
import { GlowFitnessService } from "./service";

export const listWorkouts = defineEndpoint({
    run: () => GlowFitnessService.list(),
});

export const createWorkout = defineEndpoint({
    body: CreateWorkoutSchema,
    status: HttpStatusCode.CREATED,
    run: ({ body }) => GlowFitnessService.create(body),
});

export const updateWorkout = defineEndpoint({
    params: IdParamSchema,
    body: UpdateWorkoutSchema,
    run: ({ params, body }) => GlowFitnessService.update(params.id, body),
});

export const deleteWorkout = defineEndpoint({
    params: IdParamSchema,
    run: ({ params }) => GlowFitnessService.remove(params.id),
});
