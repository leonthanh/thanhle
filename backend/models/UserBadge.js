const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const UserBadge = sequelize.define(
  "UserBadge",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    badgeKey: { type: DataTypes.STRING(40), allowNull: false },
  },
  {
    tableName: "user_badges",
    timestamps: true,
    updatedAt: false,
    indexes: [{ unique: true, fields: ["userId", "badgeKey"] }],
  }
);

module.exports = UserBadge;
