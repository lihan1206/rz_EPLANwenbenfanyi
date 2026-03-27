import { DataTypes } from "sequelize";

export function initFileAsset(sequelize) {
  return sequelize.define(
    "file_asset",
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true
      },
      assetName: {
        type: DataTypes.STRING(180),
        allowNull: false
      },
      fileType: {
        type: DataTypes.STRING(20),
        allowNull: false
      },
      bizScene: {
        type: DataTypes.STRING(120),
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
      statusText: {
        type: DataTypes.STRING(24),
        allowNull: false
      },
      rowCount: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0
      },
      remarkText: {
        type: DataTypes.STRING(220),
        allowNull: false
      }
    },
    {
      tableName: "file_asset",
      underscored: true
    }
  );
}

