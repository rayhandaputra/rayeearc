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

const { url, ...mainConfig } = databases.main;

export const SequelizeConnection = {
    main: url
        ? new Sequelize(url, {
              ...dbOptions,
              dialectOptions: mainConfig.dialectOptions,
          })
        : new Sequelize({
              ...mainConfig,
              ...dbOptions,
          }),
};
