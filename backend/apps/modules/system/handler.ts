import { defineEndpoint } from "../../builder";
import { SystemService } from "./service";

export const getWelcome = defineEndpoint({
    run: () => SystemService.getWelcome(),
});

export const getHealth = defineEndpoint({
    run: () => SystemService.getHealth(),
});
