const express = require("express");
const { requireAuth } = require("../middlewares/auth");
const { AppSetting, User, TaAssessmentAttempt } = require("../models");
const {
  ASSESSMENT_CODE,
  MONTH,
  PASS_SCORE,
  QUESTIONS,
  TITLE,
} = require("../modules/taAssessment/questionBank");
const {
  canTakeTaAssessment,
  canViewTaAssessmentResults,
  normalizePhone,
  scoreAnswers,
} = require("../modules/taAssessment/assessment");

const router = express.Router();
const ELIGIBLE_PHONES_SETTING_KEY = "ta-assessment-eligible-phones";

const sendRouteError = (res, error, fallbackMessage) => {
  const statusCode = Number(error?.statusCode) || 500;
  if (statusCode >= 500) {
    console.error("TA assessment route error:", error);
  }
  return res
    .status(statusCode)
    .json({ message: error?.message || fallbackMessage });
};

const normalizeDetailedResults = (value) => {
  let details = value;
  if (typeof details === "string") {
    try {
      details = JSON.parse(details);
    } catch {
      throw new Error("Dữ liệu chi tiết bài làm không hợp lệ.");
    }
  }
  if (Array.isArray(details)) return details;
  if (details && typeof details === "object") return Object.values(details);
  return [];
};

const serializeAttempt = (row) => {
  const attempt = row.get({ plain: true });
  return {
    ...attempt,
    detailedResults: normalizeDetailedResults(attempt.detailedResults),
  };
};

const parseAttemptId = (value) => {
  const attemptId = Number.parseInt(value, 10);
  return Number.isSafeInteger(attemptId) && attemptId > 0 ? attemptId : null;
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

const normalizeEligiblePhone = (value) => {
  const phone = normalizePhone(value);
  if (!/^0\d{9}$/.test(phone)) {
    const error = new Error("Vui lòng nhập số điện thoại hợp lệ gồm 10 chữ số.");
    error.statusCode = 400;
    throw error;
  }
  return phone;
};

const loadEligiblePhones = async () => {
  const setting = await AppSetting.findOne({
    where: { settingKey: ELIGIBLE_PHONES_SETTING_KEY },
  });
  if (!setting) return { setting: null, phones: [] };

  let phones;
  try {
    phones = JSON.parse(String(setting.settingValue || "[]"));
  } catch {
    throw new Error("Danh sách số điện thoại được cấp quyền không hợp lệ.");
  }
  if (!Array.isArray(phones)) {
    throw new Error("Danh sách số điện thoại được cấp quyền không hợp lệ.");
  }

  return {
    setting,
    phones: [...new Set(phones.map(normalizeEligiblePhone))],
  };
};

const saveEligiblePhones = async (setting, phones, updatedByUserId) => {
  const values = {
    settingKey: ELIGIBLE_PHONES_SETTING_KEY,
    settingValue: JSON.stringify(phones),
    updatedByUserId,
  };

  if (setting) {
    await setting.update(values);
    return;
  }
  await AppSetting.create(values);
};

const requireEligiblePhoneManagementAccess = (req, res, next) => {
  if (!canViewTaAssessmentResults(req.taAssessmentUser)) {
    return res.status(403).json({
      message: "Chỉ admin hoặc quản lý TA mới có thể quản lý quyền làm bài.",
    });
  }
  return next();
};

const requireTaAssessmentAccess = async (req, res, next) => {
  try {
    const { phones } = await loadEligiblePhones();
    if (!canTakeTaAssessment(req.taAssessmentUser, phones)) {
      return res.status(403).json({
        message: "Số điện thoại tài khoản chưa được cấp quyền làm bài TA.",
      });
    }
    return next();
  } catch (error) {
    return sendRouteError(res, error, "Không thể kiểm tra quyền làm bài TA.");
  }
};

const requireResultsAccess = (req, res, next) => {
  if (!canViewTaAssessmentResults(req.taAssessmentUser)) {
    return res.status(403).json({ message: "Anh/chị không có quyền xem kết quả." });
  }
  return next();
};

router.get(
  "/eligibility",
  requireAuth,
  loadCurrentUser,
  async (req, res) => {
    try {
      if (req.taAssessmentUser.role !== "student") {
        return res.json({ eligible: false });
      }
      const { phones } = await loadEligiblePhones();
      return res.json({
        eligible: canTakeTaAssessment(req.taAssessmentUser, phones),
      });
    } catch (error) {
      return sendRouteError(res, error, "Không thể kiểm tra quyền làm bài TA.");
    }
  }
);

router.get(
  "/eligible-phones",
  requireAuth,
  loadCurrentUser,
  requireEligiblePhoneManagementAccess,
  async (_req, res) => {
    try {
      const { phones } = await loadEligiblePhones();
      return res.json({ phones });
    } catch (error) {
      return sendRouteError(res, error, "Không thể tải danh sách được cấp quyền.");
    }
  }
);

router.post(
  "/eligible-phones",
  requireAuth,
  loadCurrentUser,
  requireEligiblePhoneManagementAccess,
  async (req, res) => {
    try {
      const submittedPhones = Array.isArray(req.body?.phones)
        ? req.body.phones
        : [req.body?.phone];
      if (!submittedPhones.length || submittedPhones.length > 500) {
        return res.status(400).json({
          message: "Vui lòng nhập từ 1 đến 500 số điện thoại mỗi lần.",
        });
      }

      const requestedPhones = submittedPhones.map(normalizeEligiblePhone);
      const { setting, phones } = await loadEligiblePhones();
      const existingPhones = new Set(phones);
      const newPhones = [...new Set(requestedPhones)].filter(
        (phone) => !existingPhones.has(phone)
      );
      const nextPhones = [...phones, ...newPhones];
      if (newPhones.length) {
        await saveEligiblePhones(setting, nextPhones, req.taAssessmentUser.id);
      }
      return res.json({
        phones: nextPhones,
        addedCount: newPhones.length,
        duplicateCount: requestedPhones.length - newPhones.length,
      });
    } catch (error) {
      return sendRouteError(res, error, "Không thể cấp quyền làm bài TA.");
    }
  }
);

router.delete(
  "/eligible-phones/:phone",
  requireAuth,
  loadCurrentUser,
  requireEligiblePhoneManagementAccess,
  async (req, res) => {
    try {
      const phone = normalizeEligiblePhone(req.params.phone);
      const { setting, phones } = await loadEligiblePhones();
      const nextPhones = phones.filter((item) => item !== phone);
      if (nextPhones.length === phones.length) {
        return res.status(404).json({ message: "Không tìm thấy số điện thoại được cấp quyền." });
      }
      await saveEligiblePhones(setting, nextPhones, req.taAssessmentUser.id);
      return res.json({ phones: nextPhones });
    } catch (error) {
      return sendRouteError(res, error, "Không thể thu hồi quyền làm bài TA.");
    }
  }
);

router.get(
  "/questions",
  requireAuth,
  loadCurrentUser,
  requireStudentAccount,
  requireTaAssessmentAccess,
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
  requireTaAssessmentAccess,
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
          questionResults: score.detailedResults.map((result) => ({
            questionId: result.questionId,
            questionNumber: result.questionNumber,
            reference: result.reference,
            prompt: result.prompt,
            options: result.options,
            selectedOptionId: result.selectedOptionId,
            selectedAnswer: result.selectedAnswer,
          })),
        },
      });
    } catch (error) {
      return sendRouteError(res, error, "Không thể lưu kết quả bài đánh giá.");
    }
  }
);

router.get(
  "/my-notifications",
  requireAuth,
  loadCurrentUser,
  requireStudentAccount,
  requireTaAssessmentAccess,
  async (req, res) => {
    try {
      const attempts = await TaAssessmentAttempt.findAll({
        where: {
          userId: req.taAssessmentUser.id,
          assessmentCode: ASSESSMENT_CODE,
          deletedAt: null,
        },
        order: [["submittedAt", "DESC"], ["id", "DESC"]],
        limit: 30,
        attributes: [
          "id",
          "attemptNumber",
          "score",
          "totalQuestions",
          "percentage",
          "passed",
          "submittedAt",
          "studentResultSeenAt",
          "managerReminderAt",
          "studentReminderSeenAt",
        ],
      });

      return res.json({
        notifications: attempts.map((row) => {
          const attempt = row.get({ plain: true });
          const reminderAt = attempt.managerReminderAt
            ? new Date(attempt.managerReminderAt).getTime()
            : 0;
          const reminderSeenAt = attempt.studentReminderSeenAt
            ? new Date(attempt.studentReminderSeenAt).getTime()
            : 0;

          return {
            id: attempt.id,
            attemptNumber: attempt.attemptNumber,
            score: attempt.score,
            totalQuestions: attempt.totalQuestions,
            percentage: attempt.percentage,
            passed: attempt.passed,
            submittedAt: attempt.submittedAt,
            managerReminderAt: attempt.managerReminderAt,
            isResultSeen: Boolean(attempt.studentResultSeenAt),
            isReminderSeen: !reminderAt || reminderSeenAt >= reminderAt,
            isUnread:
              !attempt.studentResultSeenAt ||
              (Boolean(reminderAt) && reminderSeenAt < reminderAt),
          };
        }),
      });
    } catch (error) {
      return sendRouteError(res, error, "Không thể tải thông báo bài làm TA.");
    }
  }
);

router.post(
  "/my-notifications/:attemptId/seen",
  requireAuth,
  loadCurrentUser,
  requireStudentAccount,
  requireTaAssessmentAccess,
  async (req, res) => {
    try {
      const attemptId = parseAttemptId(req.params.attemptId);
      if (!attemptId) {
        return res.status(400).json({ message: "Mã bài làm không hợp lệ." });
      }

      const attempt = await TaAssessmentAttempt.findOne({
        where: {
          id: attemptId,
          userId: req.taAssessmentUser.id,
          assessmentCode: ASSESSMENT_CODE,
          deletedAt: null,
        },
      });
      if (!attempt) {
        return res.status(404).json({ message: "Không tìm thấy thông báo bài làm." });
      }

      const seenAt = new Date();
      await attempt.update({
        studentResultSeenAt: seenAt,
        ...(attempt.managerReminderAt ? { studentReminderSeenAt: seenAt } : {}),
      });
      return res.json({ seen: true });
    } catch (error) {
      return sendRouteError(res, error, "Không thể cập nhật trạng thái thông báo.");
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
  "/admin-notifications",
  requireAuth,
  loadCurrentUser,
  requireResultsAccess,
  async (_req, res) => {
    try {
      const attempts = await TaAssessmentAttempt.findAll({
        where: { assessmentCode: ASSESSMENT_CODE, deletedAt: null },
        order: [["submittedAt", "DESC"], ["id", "DESC"]],
        limit: 30,
        attributes: [
          "id",
          "studentName",
          "studentPhone",
          "attemptNumber",
          "score",
          "totalQuestions",
          "passed",
          "submittedAt",
          "managerReminderAt",
        ],
      });
      return res.json({
        notifications: attempts.map((row) => row.get({ plain: true })),
      });
    } catch (error) {
      return sendRouteError(res, error, "Không thể tải thông báo bài làm TA.");
    }
  }
);

router.post(
  "/attempts/:attemptId/reminder",
  requireAuth,
  loadCurrentUser,
  requireResultsAccess,
  async (req, res) => {
    try {
      const attemptId = parseAttemptId(req.params.attemptId);
      if (!attemptId) {
        return res.status(400).json({ message: "Mã bài làm không hợp lệ." });
      }

      const attempt = await TaAssessmentAttempt.findByPk(attemptId);
      if (!attempt || attempt.assessmentCode !== ASSESSMENT_CODE || attempt.deletedAt) {
        return res.status(404).json({ message: "Không tìm thấy bài làm." });
      }

      const reminderAt = new Date();
      await attempt.update({
        managerReminderAt: reminderAt,
        managerReminderByUserId: req.taAssessmentUser.id,
        studentReminderSeenAt: null,
      });
      return res.json({ reminderAt });
    } catch (error) {
      return sendRouteError(res, error, "Không thể gửi lời nhắc cho trợ giảng.");
    }
  }
);

router.delete(
  "/attempts/:attemptId",
  requireAuth,
  loadCurrentUser,
  requireResultsAccess,
  async (req, res) => {
    try {
      const attemptId = parseAttemptId(req.params.attemptId);
      if (!attemptId) {
        return res.status(400).json({ message: "Mã bài làm không hợp lệ." });
      }

      const attempt = await TaAssessmentAttempt.findByPk(attemptId);
      if (!attempt || attempt.assessmentCode !== ASSESSMENT_CODE || attempt.deletedAt) {
        return res.status(404).json({ message: "Không tìm thấy bài làm." });
      }

      await attempt.update({
        deletedAt: new Date(),
        deletedByUserId: req.taAssessmentUser.id,
      });
      return res.json({ deleted: true });
    } catch (error) {
      return sendRouteError(res, error, "Không thể ẩn bài làm.");
    }
  }
);

router.get(
  "/results/:attemptId",
  requireAuth,
  loadCurrentUser,
  requireResultsAccess,
  async (req, res) => {
    try {
      const attemptId = parseAttemptId(req.params.attemptId);
      if (!attemptId) {
        return res.status(400).json({ message: "Mã bài làm không hợp lệ." });
      }

      const row = await TaAssessmentAttempt.findByPk(attemptId);
      if (!row || row.assessmentCode !== ASSESSMENT_CODE || row.deletedAt) {
        return res.status(404).json({ message: "Không tìm thấy bài làm." });
      }
      return res.json({ attempt: serializeAttempt(row) });
    } catch (error) {
      return sendRouteError(res, error, "Không thể tải chi tiết bài làm.");
    }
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
        where: { assessmentCode: ASSESSMENT_CODE, deletedAt: null },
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
          where: { assessmentCode: ASSESSMENT_CODE, passed: true, deletedAt: null },
        }),
        limit,
        offset,
        attempts: rows.map(serializeAttempt),
      });
    } catch (error) {
      return sendRouteError(res, error, "Không thể tải kết quả bài đánh giá.");
    }
  }
);

module.exports = router;
