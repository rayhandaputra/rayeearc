export const databases = {
    main: {
        username: Bun.env.DB_USERNAME || "postgres",
        password: Bun.env.DB_PASSWORD || "",
        host: Bun.env.DB_HOST || "127.0.0.1",
        database: Bun.env.DB_NAME || "rayeearc",
        port: Number(Bun.env.DB_PORT || 5432),
        ssl: Bun.env.DB_SSL === "true",
        dialect: "postgres" as const,
        dialectOptions:
            Bun.env.DB_SSL === "true"
                ? { ssl: { require: true, rejectUnauthorized: false } }
                : {},
    },
};
