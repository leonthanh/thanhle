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
    findByPk: jest.fn(),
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
  const originalManagerPhone = process.env.TA_ASSESSMENT_REPORT_MANAGER_PHONE;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.TA_ASSESSMENT_REPORT_MANAGER_PHONE = "0912345678";
    AppSetting.findOne.mockResolvedValue(null);
    AppSetting.create.mockImplementation(async (values) => values);
    User.findByPk.mockResolvedValue({
      id: 42,
      name: "TA Student",
      phone: "0901000000",
      role: "student",
    });
    TaAssessmentAttempt.count.mockResolvedValue(0);
    TaAssessmentAttempt.create.mockImplementation(async (values) => ({
      id: 12,
      ...values,
    }));
    TaAssessmentAttempt.findAndCountAll.mockResolvedValue({ count: 0, rows: [] });
  });

  afterAll(() => {
    if (originalManagerPhone === undefined) {
      delete process.env.TA_ASSESSMENT_REPORT_MANAGER_PHONE;
    } else {
      process.env.TA_ASSESSMENT_REPORT_MANAGER_PHONE = originalManagerPhone;
    }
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

  test("restricts eligible phone management to admins", async () => {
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

  test("only administrators and the configured teacher can view reports", async () => {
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
      phone: "+84 912-345-678",
    });
    await request(app)
      .get("/api/ta-assessments/results")
      .expect(200);
    expect(TaAssessmentAttempt.findAndCountAll).toHaveBeenCalledTimes(1);
  });
});
