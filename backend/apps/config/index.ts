const envSource =
    (globalThis as { Bun?: { env?: Record<string, string | undefined> } }).Bun
        ?.env ?? process.env;
const env = envSource.ENV || envSource.NODE_ENV || "development";

export const CONFIG = {
    port: Number(envSource.PORT || 3109),
    env,
    isProduction: env === "production",
    version: {
        code: envSource.VERSION_CODE || "1",
        name: envSource.VERSION_NAME || "0.0.1",
    },
};
