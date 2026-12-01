const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const TaAssessmentAttempt = sequelize.define(
  "TaAssessmentAttempt",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    assessmentCode: {
      type: DataTypes.STRING(40),
      allowNull: false,
    },
    assessmentMonth: {
      type: DataTypes.STRING(7),
      allowNull: false,
    },
    studentName: {
      type: DataTypes.STRING(160),
      allowNull: false,
    },
    studentPhone: {
      type: DataTypes.STRING(40),
      allowNull: true,
    },
    attemptNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    score: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    totalQuestions: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    percentage: {
      type: DataTypes.DECIMAL(5, 1),
      allowNull: false,
    },
    passed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
    },
    detailedResults: {
      type: DataTypes.JSON,
      allowNull: false,
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    deletedByUserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    studentResultSeenAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    managerReminderAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    managerReminderByUserId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    studentReminderSeenAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    submittedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "ta_assessment_attempts",
    timestamps: true,
    indexes: [
      { fields: ["assessmentCode", "submittedAt"] },
      { fields: ["userId", "assessmentCode", "submittedAt"] },
    ],
  }
);

module.exports = TaAssessmentAttempt;
