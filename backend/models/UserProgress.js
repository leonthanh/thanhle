const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const UserProgress = sequelize.define(
  "UserProgress",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    totalXp: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    level: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    currentStreak: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    longestStreak: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    lastActiveDate: { type: DataTypes.STRING(10), allowNull: true }, // YYYY-MM-DD (giờ VN)
    gamesPlayed: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    classCode: { type: DataTypes.STRING(60), allowNull: true },
    showOnLeaderboard: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: "user_progress", timestamps: true, indexes: [{ fields: ["classCode"] }] }
);

module.exports = UserProgress;
