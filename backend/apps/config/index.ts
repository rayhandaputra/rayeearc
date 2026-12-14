export const CONFIG = {
    port: Number(Bun.env.PORT || 3109),
    env: Bun.env.ENV || "development",
    version: {
        code: Bun.env.VERSION_CODE || "1",
        name: Bun.env.VERSION_NAME || "0.0.1",
    },
};
