import { createHash } from "node:crypto";
import { DataTypes, Model, type InitOptions, type ModelAttributes, type Sequelize } from "sequelize";
import { ulid } from "ulid";

export interface BaseGlowAttributes {
    id: string;
    created_on: Date;
    modified_on: Date;
    deleted: boolean;
    checksum: string;
}

const STANDARD_KEYS = new Set(["id", "created_on", "modified_on", "deleted", "checksum"]);

const sortCanonical = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(sortCanonical);
    if (value instanceof Date) return value.toISOString();
    if (value && typeof value === "object") {
        return Object.keys(value as Record<string, unknown>)
            .sort()
            .reduce<Record<string, unknown>>((acc, key) => {
                acc[key] = sortCanonical((value as Record<string, unknown>)[key]);
                return acc;
            }, {});
    }
    return value;
};

export const computeChecksum = (payload: Record<string, unknown>): string => {
    const domainPayload: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(payload)) {
        if (!STANDARD_KEYS.has(key)) {
            domainPayload[key] = val;
        }
    }
    const canonical = JSON.stringify(sortCanonical(domainPayload));
    return createHash("sha256").update(canonical).digest("hex");
};

export const baseColumns = (): ModelAttributes => ({
    id: {
        type: DataTypes.STRING(26),
        primaryKey: true,
        allowNull: false,
        defaultValue: () => ulid(),
    },
    created_on: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },
    modified_on: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },
    deleted: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
    },
    checksum: {
        type: DataTypes.STRING(64),
        allowNull: false,
        defaultValue: "",
    },
});

export const baseModelOptions = (
    sequelize: Sequelize,
    tableName: string
): Omit<InitOptions<Model>, "modelName"> => ({
    sequelize,
    tableName,
    timestamps: true,
    createdAt: "created_on",
    updatedAt: "modified_on",
    defaultScope: {
        where: { deleted: false },
    },
    scopes: {
        withDeleted: {},
    },
    hooks: {
        beforeValidate: (instance: Model) => {
            if (!instance.getDataValue("id")) {
                instance.setDataValue("id", ulid());
            }
            const raw = instance.get({ plain: true }) as Record<string, unknown>;
            instance.setDataValue("checksum", computeChecksum(raw));
        },
    },
});
