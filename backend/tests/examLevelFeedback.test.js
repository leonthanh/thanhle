jest.mock("../models", () => ({
  ExamLevel: { findOne: jest.fn() },
  ExamLevelSubmission: { findOne: jest.fn(), findAll: jest.fn() },
  ExamLevelTest: { findAll: jest.fn() },
}));
jest.mock("../modules/placement/service", () => ({}));

const { ExamLevel, ExamLevelSubmission, ExamLevelTest } = require("../models");
const service = require("../modules/examLevels/service");

const fakeSubmission = (data) => {
  const row = {
    ...data,
    update: jest.fn(async (changes) => Object.assign(row, changes)),
    toJSON: () => ({ ...row }),
  };
  return row;
};

describe("Prepare feedback", () => {
  beforeEach(() => {
    ExamLevel.findOne.mockResolvedValue({ id: 1, code: "prepare", isActive: true });
  });

  test("keeps the reviewer name and marks the feedback as new", async () => {
    const row = fakeSubmission({ id: 5, detailedResults: {} });
    ExamLevelSubmission.findOne.mockResolvedValue(row);

    await service.saveSubmissionReview({
      code: "prepare",
      submissionId: 5,
      body: { feedback: "Good", feedbackBy: "Thanh" },
      user: { id: 1 },
    });

    expect(row.responseFeedback.overall).toMatchObject({ feedbackBy: "Thanh", seen: false });
    expect(row.status).toBe("reviewed");
  });

  test("lists only the signed-in student's work and marks it seen", async () => {
    const row = fakeSubmission({
      id: 5,
      testId: 2,
      skill: "listening",
      score: 8,
      totalQuestions: 10,
      feedback: "Good",
      responseFeedback: { items: {}, overall: { feedbackBy: "Thanh", seen: false } },
    });
    ExamLevelSubmission.findAll.mockResolvedValue([row]);
    ExamLevelTest.findAll.mockResolvedValue([{ id: 2, studentResultVisibility: "confirmation" }]);

    const [item] = await service.listMyFeedback({ user: { id: 9 } });
    expect(ExamLevelSubmission.findAll.mock.calls[0][0].where.userId).toBe(9);
    expect(item).toMatchObject({ feedbackBy: "Thanh", feedbackSeen: false, score: null });

    expect(await service.markMyFeedbackSeen({ user: { id: 9 } })).toEqual({ updatedCount: 1 });
    expect(row.responseFeedback.overall.seen).toBe(true);
  });
});
