const { DataTypes } = require("sequelize");
const sequelize = require("../db");

// Sổ lỗi sai: mỗi dòng là một mục (từ vựng...) học sinh từng làm sai, kèm lịch ôn kiểu Leitner.
const MistakeItem = sequelize.define(
  "MistakeItem",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    itemKey: { type: DataTypes.STRING(120), allowNull: false }, // vd "ix35:relative"
    box: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    nextReviewDate: { type: DataTypes.STRING(10), allowNull: true }, // YYYY-MM-DD (giờ VN)
    wrongCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    mastered: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  {
    tableName: "mistake_items",
    timestamps: true,
    indexes: [
      { unique: true, fields: ["userId", "itemKey"] },
      { fields: ["userId", "mastered", "nextReviewDate"] },
    ],
  }
);

module.exports = MistakeItem;
