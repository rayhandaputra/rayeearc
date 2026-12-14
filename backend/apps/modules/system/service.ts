import { SequelizeConnection } from "../../core";
import { SYSTEM_INFO } from "./constant";

export const SystemService = {
    getWelcome: () => SYSTEM_INFO.WELCOME_MESSAGE,

    getHealth: async () => {
        let database: "connected" | "disconnected" = "disconnected";
        try {
            await SequelizeConnection.main.authenticate();
            database = "connected";
        } catch {
            database = "disconnected";
        }

        return {
            service: SYSTEM_INFO.SERVICE_NAME,
            ok: true,
            database,
        };
    },
};
