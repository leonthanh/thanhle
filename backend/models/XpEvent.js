const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const XpEvent = sequelize.define(
  "XpEvent",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    source: { type: DataTypes.STRING(20), allowNull: false }, // game | streak | test
    refId: { type: DataTypes.STRING(80), allowNull: true }, // id game / bài thi
    xp: { type: DataTypes.INTEGER, allowNull: false },
    correct: { type: DataTypes.INTEGER, allowNull: true },
    total: { type: DataTypes.INTEGER, allowNull: true },
    activityDate: { type: DataTypes.STRING(10), allowNull: false }, // YYYY-MM-DD (giờ VN)
  },
  {
    tableName: "xp_events",
    timestamps: true,
    updatedAt: false,
    indexes: [
      { fields: ["userId", "activityDate"] },
      { fields: ["activityDate"] },
    ],
  }
);

module.exports = XpEvent;
