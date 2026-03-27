import { DataTypes } from "sequelize";

export function initSystemNotice(sequelize) {
  return sequelize.define(
    "system_notice",
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true
      },
      title: {
        type: DataTypes.STRING(180),
        allowNull: false
      },
      levelTag: {
        type: DataTypes.STRING(20),
        allowNull: false
      },
      publishStatus: {
        type: DataTypes.STRING(20),
        allowNull: false
      },
      publisherName: {
        type: DataTypes.STRING(80),
        allowNull: false
      },
      bodyText: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      publishAt: {
        type: DataTypes.DATE,
        allowNull: false
      }
    },
    {
      tableName: "system_notice",
      underscored: true
    }
  );
}

