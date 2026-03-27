import { Sequelize } from "sequelize";
import { appCfg } from "./env.js";

export const sequelize = new Sequelize(appCfg.dbName, appCfg.dbUser, appCfg.dbPassword, {
  host: appCfg.dbHost,
  port: appCfg.dbPort,
  dialect: "mysql",
  logging: false,
  timezone: "+08:00",
  dialectOptions: {
    dateStrings: true
  }
});

