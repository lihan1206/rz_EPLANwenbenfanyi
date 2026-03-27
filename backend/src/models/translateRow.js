import { DataTypes } from "sequelize";

export function initTranslateRow(sequelize) {
  return sequelize.define(
    "translate_row",
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true
      },
      seqNo: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false
      },
      originalText: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      translatedText: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      textField: {
        type: DataTypes.STRING(60),
        allowNull: true
      }
    },
    {
      tableName: "translate_row",
      underscored: true
    }
  );
}

