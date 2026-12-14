import type { Model, ModelStatic } from "sequelize";
import { NotFoundError } from "../builder";

export const updateRecordById = async <T extends Model>(
    model: ModelStatic<T>,
    id: string,
    patch: Record<string, unknown>,
    label: string
) => {
    const row = await model.findByPk(id);
    if (!row) throw new NotFoundError(`${label} not found`);
    await row.update(patch);
    return row.get({ plain: true }) as Record<string, unknown>;
};

export const softDeleteRecordById = async <T extends Model>(
    model: ModelStatic<T>,
    id: string,
    label: string
) => {
    const row = await model.findByPk(id);
    if (!row) throw new NotFoundError(`${label} not found`);
    await row.update({ deleted: true });
    return { id, deleted: true };
};
