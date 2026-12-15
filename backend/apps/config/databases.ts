export interface MainDatabaseConfig {
    url?: string;
    username: string;
    password: string;
    host: string;
    database: string;
    port: number;
    ssl: boolean;
    dialect: "postgres";
    dialectOptions: {
        ssl?: {
            require: boolean;
            rejectUnauthorized: boolean;
        };
    };
}

const getEnvSource = (): Record<string, string | undefined> =>
    (globalThis as { Bun?: { env?: Record<string, string | undefined> } }).Bun
        ?.env ?? process.env;

export function resolveMainDatabaseConfig(
    envVars: Record<string, string | undefined> = getEnvSource(),
): MainDatabaseConfig {
    const env = envVars.ENV || envVars.NODE_ENV || "development";
    const isProduction = env === "production";

    const connectionUrl = (
        isProduction
            ? envVars.PRODUCTION_DATABASE_URL || envVars.DATABASE_URL || ""
            : envVars.DATABASE_URL || ""
    ).trim();

    const rejectUnauthorized = envVars.DB_SSL_REJECT_UNAUTHORIZED !== "false";

    if (connectionUrl) {
        let parsed: URL;
        try {
            parsed = new URL(connectionUrl);
        } catch {
            throw new Error(
                "Invalid PostgreSQL connection URL in database configuration.",
            );
        }

        if (
            parsed.protocol !== "postgres:" &&
            parsed.protocol !== "postgresql:"
        ) {
            throw new Error(
                "Unsupported database protocol; expected postgres:// or postgresql://.",
            );
        }

        const sslMode = parsed.searchParams.get("sslmode");
        const sslEnabled =
            envVars.DB_SSL === "false"
                ? false
                : isProduction ||
                  sslMode === "require" ||
                  sslMode === "verify-ca" ||
                  sslMode === "verify-full" ||
                  envVars.DB_SSL === "true";

        return {
            url: connectionUrl,
            username: decodeURIComponent(parsed.username || ""),
            password: decodeURIComponent(parsed.password || ""),
            host: parsed.hostname,
            database: parsed.pathname.replace(/^\//, "") || "postgres",
            port: Number(parsed.port || 5432),
            ssl: sslEnabled,
            dialect: "postgres",
            dialectOptions: sslEnabled
                ? { ssl: { require: true, rejectUnauthorized } }
                : {},
        };
    }

    const sslEnabled = isProduction
        ? envVars.DB_SSL !== "false"
        : envVars.DB_SSL === "true";

    return {
        username: envVars.DB_USERNAME || "postgres",
        password: envVars.DB_PASSWORD || "",
        host: envVars.DB_HOST || "127.0.0.1",
        database: envVars.DB_NAME || "rayeearc",
        port: Number(envVars.DB_PORT || 5432),
        ssl: sslEnabled,
        dialect: "postgres",
        dialectOptions: sslEnabled
            ? { ssl: { require: true, rejectUnauthorized } }
            : {},
    };
}

export const databases = {
    main: resolveMainDatabaseConfig(),
};
