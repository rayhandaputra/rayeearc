import { Sequelize } from "sequelize";
import type { SequelizeOptions } from "sequelize-typescript";
import * as pg from "pg";
import { databases } from "../../config/databases";
import { CONFIG } from "../../config";

const dbOptions: SequelizeOptions = {
    dialect: "postgres",
    dialectModule: pg,
    logging: CONFIG.env === "development" ? console.log : false,
};

export const SequelizeConnection = {
    main: new Sequelize({
        ...databases.main,
        ...dbOptions,
    }),
};
