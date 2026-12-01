jest.mock("../middlewares/auth", () => ({
  requireAuth: (req, _res, next) => {
    req.user = { id: 42, role: "student" };
    next();
  },
}));

jest.mock("../models", () => ({
  AppSetting: {
    findOne: jest.fn(),
    create: jest.fn(),
  },
  User: {
    findByPk: jest.fn(),
  },
  TaAssessmentAttempt: {
    count: jest.fn(),
    create: jest.fn(),
    findAll: jest.fn(),
    findByPk: jest.fn(),
    findOne: jest.fn(),
    findAndCountAll: jest.fn(),
  },
}));

const express = require("express");
const request = require("supertest");
const { AppSetting, User, TaAssessmentAttempt } = require("../models");
const { QUESTIONS } = require("../modules/taAssessment/questionBank");
const router = require("../routes/taAssessments");

const app = express();
app.use(express.json());
app.use("/api/ta-assessments", router);

describe("TA assessment routes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    AppSetting.findOne.mockResolvedValue(null);
    AppSetting.create.mockImplementation(async (values) => values);
    User.findByPk.mockResolvedValue({
      id: 42,
      name: "TA Student",
      phone: "0901000000",
      role: "student",
    });
    TaAssessmentAttempt.count.mockResolvedValue(0);
    TaAssessmentAttempt.findAll.mockResolvedValue([]);
    TaAssessmentAttempt.findByPk.mockResolvedValue(null);
    TaAssessmentAttempt.findOne.mockResolvedValue(null);
    TaAssessmentAttempt.create.mockImplementation(async (values) => ({
      id: 12,
      ...values,
    }));
    TaAssessmentAttempt.findAndCountAll.mockResolvedValue({ count: 0, rows: [] });
  });

  test("returns questions without disclosing the answer key", async () => {
    AppSetting.findOne.mockResolvedValue({
      settingValue: JSON.stringify(["0901000000"]),
    });
    const response = await request(app)
      .get("/api/ta-assessments/questions")
      .expect(200);

    expect(response.body.questions).toHaveLength(30);
    expect(response.body.questions[0].options).toHaveLength(4);
    expect(response.body.questions[0]).not.toHaveProperty("correctOptionId");
    expect(response.body.questions[0].options[0]).not.toHaveProperty("correct");
  });

  test("reports eligibility only when the student's phone is on the access list", async () => {
    AppSetting.findOne.mockResolvedValue({
      settingValue: JSON.stringify(["+84 901-000-000"]),
    });

    await request(app)
      .get("/api/ta-assessments/eligibility")
      .expect(200)
      .expect({ eligible: true });

    AppSetting.findOne.mockResolvedValue({
      settingValue: JSON.stringify(["0912345678"]),
    });
    await request(app)
      .get("/api/ta-assessments/eligibility")
      .expect(200)
      .expect({ eligible: false });
  });

  test("denies questions when the student phone has not been authorized", async () => {
    await request(app)
      .get("/api/ta-assessments/questions")
      .expect(403);
  });

  test("lets admins add and remove normalized eligible phone numbers", async () => {
    User.findByPk.mockResolvedValue({
      id: 1,
      role: "admin",
      name: "Admin",
      phone: "0900000000",
    });

    const addResponse = await request(app)
      .post("/api/ta-assessments/eligible-phones")
      .send({ phone: "+84 912-345-678" })
      .expect(200);
    expect(addResponse.body.phones).toEqual(["0912345678"]);
    expect(AppSetting.create).toHaveBeenCalledWith(
      expect.objectContaining({
        settingKey: "ta-assessment-eligible-phones",
        settingValue: '["0912345678"]',
        updatedByUserId: 1,
      })
    );

    const update = jest.fn().mockResolvedValue(undefined);
    AppSetting.findOne.mockResolvedValue({
      settingValue: '["0912345678"]',
      update,
    });
    const removeResponse = await request(app)
      .delete("/api/ta-assessments/eligible-phones/0912345678")
      .expect(200);
    expect(removeResponse.body.phones).toEqual([]);
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({ settingValue: "[]", updatedByUserId: 1 })
    );
  });

  test("imports multiple eligible phones in a single admin request", async () => {
    User.findByPk.mockResolvedValue({
      id: 1,
      role: "admin",
      name: "Admin",
      phone: "0900000000",
    });

    const response = await request(app)
      .post("/api/ta-assessments/eligible-phones")
      .send({ phones: ["0912345678", "+84 901-000-000", "0912345678"] })
      .expect(200);

    expect(response.body.phones).toEqual(["0912345678", "0901000000"]);
    expect(response.body.addedCount).toBe(2);
    expect(response.body.duplicateCount).toBe(1);
    expect(AppSetting.create).toHaveBeenCalledWith(
      expect.objectContaining({
        settingValue: '["0912345678","0901000000"]',
      })
    );
  });

  test("lets the TA manager teacher manage eligible phone numbers", async () => {
    User.findByPk.mockResolvedValue({
      id: 7,
      role: "teacher",
      name: "Trinh",
      phone: "0784511179",
    });
    const setting = {
      settingValue: '["0901000000"]',
      update: jest.fn(async (values) => {
        setting.settingValue = values.settingValue;
      }),
    };
    AppSetting.findOne.mockImplementation(async () => setting);

    await request(app)
      .get("/api/ta-assessments/eligible-phones")
      .expect(200)
      .expect({ phones: ["0901000000"] });
    await request(app)
      .post("/api/ta-assessments/eligible-phones")
      .send({ phone: "0912345678" })
      .expect(200)
      .expect({ phones: ["0901000000", "0912345678"], addedCount: 1, duplicateCount: 0 });
    await request(app)
      .delete("/api/ta-assessments/eligible-phones/0912345678")
      .expect(200)
      .expect({ phones: ["0901000000"] });

    expect(setting.update).toHaveBeenCalledWith(
      expect.objectContaining({ updatedByUserId: 7 })
    );
  });

  test("rejects TA phone management for students and unrelated teachers", async () => {
    await request(app)
      .post("/api/ta-assessments/eligible-phones")
      .send({ phone: "0912345678" })
      .expect(403);

    User.findByPk.mockResolvedValue({
      id: 8,
      role: "teacher",
      name: "Other teacher",
      phone: "0784511178",
    });
    await request(app)
      .post("/api/ta-assessments/eligible-phones")
      .send({ phone: "0912345678" })
      .expect(403);

    expect(AppSetting.create).not.toHaveBeenCalled();
  });

  test("persists a server-scored attempt for the authenticated student", async () => {
    AppSetting.findOne.mockResolvedValue({
      settingValue: JSON.stringify(["0901000000"]),
    });
    const answers = QUESTIONS.map((question) => ({
      questionId: question.id,
      optionId: question.correctOptionId,
    }));

    const response = await request(app)
      .post("/api/ta-assessments/attempts")
      .send({ answers })
      .expect(201);

    expect(TaAssessmentAttempt.create).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 42,
        attemptNumber: 1,
        score: 30,
        totalQuestions: 30,
        passed: true,
      })
    );
    expect(response.body.attempt.score).toBe(30);
    expect(response.body.attempt.questionResults).toHaveLength(30);
    expect(response.body.attempt.questionResults[0]).toEqual(
      expect.objectContaining({
        questionNumber: 1,
        options: expect.any(Array),
        selectedAnswer: expect.any(String),
      })
    );
    expect(response.body.attempt.questionResults[0]).not.toHaveProperty("correctAnswer");
    expect(response.body.attempt.questionResults[0]).not.toHaveProperty(
      "correctOptionId"
    );
    expect(response.body.attempt.questionResults[0]).not.toHaveProperty("explanation");
  });

  test("returns normalized attempt details only to report viewers", async () => {
    User.findByPk.mockResolvedValue({
      id: 1,
      role: "admin",
      name: "Admin",
      phone: "0900000000",
    });
    const storedAttempt = {
      id: 12,
      assessmentCode: "ta-handbook-2026-12",
      detailedResults: JSON.stringify([
        {
          questionId: "q1",
          selectedAnswer: "Đáp án đã chọn",
        },
      ]),
    };
    TaAssessmentAttempt.findByPk.mockResolvedValue({
      ...storedAttempt,
      get: () => storedAttempt,
    });

    const response = await request(app)
      .get("/api/ta-assessments/results/12")
      .expect(200);

    expect(response.body.attempt.detailedResults).toEqual([
      { questionId: "q1", selectedAnswer: "Đáp án đã chọn" },
    ]);
  });

  test("denies students access to an individual attempt report", async () => {
    await request(app).get("/api/ta-assessments/results/12").expect(403);
    expect(TaAssessmentAttempt.findByPk).not.toHaveBeenCalled();
  });

  test("soft deletes attempts without removing their saved result", async () => {
    User.findByPk.mockResolvedValue({
      id: 1,
      role: "admin",
      name: "Admin",
      phone: "0900000000",
    });
    const update = jest.fn().mockResolvedValue(undefined);
    TaAssessmentAttempt.findByPk.mockResolvedValue({
      id: 12,
      assessmentCode: "ta-handbook-2026-12",
      update,
    });

    await request(app)
      .delete("/api/ta-assessments/attempts/12")
      .expect(200)
      .expect({ deleted: true });

    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({ deletedByUserId: 1, deletedAt: expect.any(Date) })
    );
  });

  test("sends a manager reminder to the TA's own assessment notification", async () => {
    User.findByPk.mockResolvedValue({
      id: 1,
      role: "admin",
      name: "Admin",
      phone: "0900000000",
    });
    const update = jest.fn().mockResolvedValue(undefined);
    TaAssessmentAttempt.findByPk.mockResolvedValue({
      id: 12,
      assessmentCode: "ta-handbook-2026-12",
      update,
    });

    await request(app)
      .post("/api/ta-assessments/attempts/12/reminder")
      .expect(200);

    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        managerReminderByUserId: 1,
        managerReminderAt: expect.any(Date),
        studentReminderSeenAt: null,
      })
    );
  });

  test("only returns a student's own TA result notifications", async () => {
    User.findByPk.mockResolvedValue({
      id: 42,
      name: "TA Student",
      phone: "0901000000",
      role: "student",
    });
    AppSetting.findOne.mockResolvedValue({
      settingValue: JSON.stringify(["0901000000"]),
    });
    const reminderAt = new Date("2026-12-01T10:00:00.000Z");
    TaAssessmentAttempt.findAll.mockResolvedValue([
      {
        get: () => ({
          id: 12,
          attemptNumber: 2,
          score: 11,
          totalQuestions: 30,
          percentage: 36.7,
          passed: false,
          submittedAt: new Date("2026-12-01T09:00:00.000Z"),
          studentResultSeenAt: null,
          managerReminderAt: reminderAt,
          studentReminderSeenAt: null,
        }),
      },
    ]);

    const response = await request(app)
      .get("/api/ta-assessments/my-notifications")
      .expect(200);

    expect(response.body.notifications[0]).toEqual(
      expect.objectContaining({
        id: 12,
        attemptNumber: 2,
        passed: false,
        isUnread: true,
        isReminderSeen: false,
        managerReminderAt: reminderAt.toISOString(),
      })
    );
    expect(TaAssessmentAttempt.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ userId: 42, deletedAt: null }),
      })
    );
  });

  test("marks a student's result and manager reminder notifications as seen", async () => {
    AppSetting.findOne.mockResolvedValue({
      settingValue: JSON.stringify(["0901000000"]),
    });
    const update = jest.fn().mockResolvedValue(undefined);
    TaAssessmentAttempt.findOne.mockResolvedValue({
      managerReminderAt: new Date("2026-12-01T10:00:00.000Z"),
      update,
    });

    await request(app)
      .post("/api/ta-assessments/my-notifications/12/seen")
      .expect(200)
      .expect({ seen: true });

    expect(TaAssessmentAttempt.findOne).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ id: 12, userId: 42, deletedAt: null }),
      })
    );
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        studentResultSeenAt: expect.any(Date),
        studentReminderSeenAt: expect.any(Date),
      })
    );
  });

  test("only administrators and the TA manager teacher can view reports", async () => {
    User.findByPk.mockResolvedValueOnce({
      id: 42,
      role: "teacher",
      phone: "0900000000",
    });
    await request(app)
      .get("/api/ta-assessments/results")
      .expect(403);
    expect(TaAssessmentAttempt.findAndCountAll).not.toHaveBeenCalled();

    User.findByPk.mockResolvedValueOnce({
      id: 42,
      role: "teacher",
      phone: "+84 784-511-179",
    });
    await request(app)
      .get("/api/ta-assessments/results")
      .expect(200);
    expect(TaAssessmentAttempt.findAndCountAll).toHaveBeenCalledTimes(1);
    expect(TaAssessmentAttempt.findAndCountAll).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { assessmentCode: "ta-handbook-2026-12", deletedAt: null },
      })
    );
  });
});
