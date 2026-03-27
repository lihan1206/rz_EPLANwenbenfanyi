import { DataTypes } from "sequelize";

export function initTranslateTask(sequelize) {
  return sequelize.define(
    "translate_task",
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true
      },
      fileName: {
        type: DataTypes.STRING(180),
        allowNull: false
      },
      sourceLang: {
        type: DataTypes.STRING(16),
        allowNull: false
      },
      targetLang: {
        type: DataTypes.STRING(16),
        allowNull: false
      },
      rowCount: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0
      },
      statusText: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "done"
      },
      exportName: {
        type: DataTypes.STRING(220),
        allowNull: true
      }
    },
    {
      tableName: "translate_task",
      underscored: true
    }
  );
}

