const { DataTypes } = require("sequelize");
const sequelize = require("../db");
const User = require("./User");

// Mỗi dòng = thêm 1 lượt làm cho một học sinh ở đúng một bài test.
const RetakeGrant = sequelize.define(
  "RetakeGrant",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: User, key: "id" },
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    },
    scope: { type: DataTypes.STRING(20), allowNull: false },
    testId: { type: DataTypes.INTEGER, allowNull: false },
    testType: { type: DataTypes.STRING(60), allowNull: false, defaultValue: "" },
    grantedByUserId: { type: DataTypes.INTEGER, allowNull: true },
  },
  {
    tableName: "retake_grants",
    timestamps: true,
    indexes: [{ fields: ["userId", "scope", "testId", "testType"] }],
  }
);

module.exports = RetakeGrant;
