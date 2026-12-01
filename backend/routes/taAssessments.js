const express = require("express");
const { requireAuth } = require("../middlewares/auth");
const { User, TaAssessmentAttempt } = require("../models");
const {
  ASSESSMENT_CODE,
  MONTH,
  PASS_SCORE,
  QUESTIONS,
  TITLE,
} = require("../modules/taAssessment/questionBank");
const {
  canViewTaAssessmentResults,
  scoreAnswers,
} = require("../modules/taAssessment/assessment");

const router = express.Router();

const sendRouteError = (res, error, fallbackMessage) => {
  const statusCode = Number(error?.statusCode) || 500;
  if (statusCode >= 500) {
    console.error("TA assessment route error:", error);
  }
  return res
    .status(statusCode)
    .json({ message: error?.message || fallbackMessage });
};

const loadCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ["id", "name", "phone", "role"],
    });

    if (!user) {
      return res.status(401).json({ message: "Tài khoản không còn tồn tại." });
    }

    req.taAssessmentUser = user;
    return next();
  } catch (error) {
    return sendRouteError(res, error, "Không thể kiểm tra tài khoản.");
  }
};

const requireStudentAccount = (req, res, next) => {
  if (req.taAssessmentUser?.role !== "student") {
    return res.status(403).json({ message: "Chỉ tài khoản học sinh được làm bài." });
  }
  return next();
};

const requireResultsAccess = (req, res, next) => {
  if (!canViewTaAssessmentResults(req.taAssessmentUser)) {
    return res.status(403).json({ message: "Anh/chị không có quyền xem kết quả." });
  }
  return next();
};

router.get(
  "/questions",
  requireAuth,
  loadCurrentUser,
  requireStudentAccount,
  async (req, res) => {
    try {
      const previousAttempts = await TaAssessmentAttempt.count({
        where: {
          userId: req.taAssessmentUser.id,
          assessmentCode: ASSESSMENT_CODE,
        },
      });

      return res.json({
        assessmentCode: ASSESSMENT_CODE,
        title: TITLE,
        month: MONTH,
        totalQuestions: QUESTIONS.length,
        passScore: PASS_SCORE,
        attemptNumber: previousAttempts + 1,
        questions: QUESTIONS.map(({ id, reference, prompt, options }) => ({
          id,
          reference,
          prompt,
          options,
        })),
      });
    } catch (error) {
      return sendRouteError(res, error, "Không thể tải bài đánh giá.");
    }
  }
);

router.post(
  "/attempts",
  requireAuth,
  loadCurrentUser,
  requireStudentAccount,
  async (req, res) => {
    try {
      const score = scoreAnswers(req.body?.answers);
      const attemptNumber =
        (await TaAssessmentAttempt.count({
          where: {
            userId: req.taAssessmentUser.id,
            assessmentCode: ASSESSMENT_CODE,
          },
        })) + 1;
      const submittedAt = new Date();
      const attempt = await TaAssessmentAttempt.create({
        userId: req.taAssessmentUser.id,
        assessmentCode: ASSESSMENT_CODE,
        assessmentMonth: MONTH,
        studentName: String(req.taAssessmentUser.name || "Trợ giảng").trim(),
        studentPhone: req.taAssessmentUser.phone || null,
        attemptNumber,
        score: score.score,
        totalQuestions: score.totalQuestions,
        percentage: score.percentage,
        passed: score.passed,
        detailedResults: score.detailedResults,
        submittedAt,
      });

      const questionResults = score.detailedResults
        .filter((result) => !result.isCorrect)
        .map((result) => {
          if (score.passed) return result;

          return {
            questionId: result.questionId,
            reference: result.reference,
            prompt: result.prompt,
            selectedOptionId: result.selectedOptionId,
            selectedAnswer: result.selectedAnswer,
            isCorrect: result.isCorrect,
          };
        });

      return res.status(201).json({
        attempt: {
          id: attempt.id,
          title: TITLE,
          month: MONTH,
          studentName: attempt.studentName,
          attemptNumber,
          score: score.score,
          totalQuestions: score.totalQuestions,
          percentage: score.percentage,
          passed: score.passed,
          submittedAt,
          questionResults,
        },
      });
    } catch (error) {
      return sendRouteError(res, error, "Không thể lưu kết quả bài đánh giá.");
    }
  }
);

router.get(
  "/report-access",
  requireAuth,
  loadCurrentUser,
  (req, res) => {
    res.json({ allowed: canViewTaAssessmentResults(req.taAssessmentUser) });
  }
);

router.get(
  "/results",
  requireAuth,
  loadCurrentUser,
  requireResultsAccess,
  async (req, res) => {
    try {
      const parsedLimit = Number.parseInt(req.query.limit, 10);
      const parsedOffset = Number.parseInt(req.query.offset, 10);
      const limit = Number.isFinite(parsedLimit)
        ? Math.min(Math.max(parsedLimit, 1), 100)
        : 50;
      const offset = Number.isFinite(parsedOffset) ? Math.max(parsedOffset, 0) : 0;
      const { count, rows } = await TaAssessmentAttempt.findAndCountAll({
        where: { assessmentCode: ASSESSMENT_CODE },
        order: [
          ["submittedAt", "DESC"],
          ["id", "DESC"],
        ],
        limit,
        offset,
      });

      return res.json({
        title: TITLE,
        month: MONTH,
        total: count,
        passedCount: await TaAssessmentAttempt.count({
          where: { assessmentCode: ASSESSMENT_CODE, passed: true },
        }),
        limit,
        offset,
        attempts: rows.map((row) => row.get({ plain: true })),
      });
    } catch (error) {
      return sendRouteError(res, error, "Không thể tải kết quả bài đánh giá.");
    }
  }
);

module.exports = router;
