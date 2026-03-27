import { DataTypes } from "sequelize";

export function initGlossaryEntry(sequelize) {
  return sequelize.define(
    "glossary_entry",
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true
      },
      termZh: {
        type: DataTypes.STRING(120),
        allowNull: false
      },
      termEn: {
        type: DataTypes.STRING(180),
        allowNull: false
      },
      termDe: {
        type: DataTypes.STRING(180),
        allowNull: true
      },
      categoryName: {
        type: DataTypes.STRING(80),
        allowNull: false
      },
      usageScene: {
        type: DataTypes.STRING(160),
        allowNull: false
      },
      standardNote: {
        type: DataTypes.STRING(220),
        allowNull: false
      }
    },
    {
      tableName: "glossary_entry",
      underscored: true
    }
  );
}

