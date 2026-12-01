jest.mock("../middlewares/auth", () => ({
  requireAuth: (req, _res, next) => {
    req.user = { id: 42, role: "student" };
    next();
  },
}));

jest.mock("../models", () => ({
  User: {
    findByPk: jest.fn(),
  },
  TaAssessmentAttempt: {
    count: jest.fn(),
    create: jest.fn(),
    findAndCountAll: jest.fn(),
  },
}));

const express = require("express");
const request = require("supertest");
const { User, TaAssessmentAttempt } = require("../models");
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
    const response = await request(app)
      .get("/api/ta-assessments/questions")
      .expect(200);

    expect(response.body.questions).toHaveLength(30);
    expect(response.body.questions[0].options).toHaveLength(4);
    expect(response.body.questions[0]).not.toHaveProperty("correctOptionId");
    expect(response.body.questions[0].options[0]).not.toHaveProperty("correct");
  });

  test("persists a server-scored attempt for the authenticated student", async () => {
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
