import { DataTypes } from "sequelize";

export function initUserEntry(sequelize) {
  return sequelize.define(
    "user_entry",
    {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true
      },
      userName: {
        type: DataTypes.STRING(60),
        allowNull: false,
        unique: true
      },
      passwordHash: {
        type: DataTypes.STRING(128),
        allowNull: false
      },
      displayName: {
        type: DataTypes.STRING(80),
        allowNull: false
      },
      roleTag: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "admin"
      }
    },
    {
      tableName: "user_entry",
      underscored: true
    }
  );
}

