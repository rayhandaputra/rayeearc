import { defineModuleRoutes } from "../../builder";
import { GLOW_FITNESS_PREFIX } from "./constant";
import { createWorkout, deleteWorkout, listWorkouts, updateWorkout } from "./handler";

export const glowFitnessRoutes = defineModuleRoutes(GLOW_FITNESS_PREFIX, (r) => {
    r.get("/workouts", listWorkouts);
    r.post("/workouts", createWorkout);
    r.patch("/workouts/:id", updateWorkout);
    r.delete("/workouts/:id", deleteWorkout);
});
