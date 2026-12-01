const {
  ASSESSMENT_CODE,
  MONTH,
  PASS_SCORE,
  QUESTIONS,
} = require("../modules/taAssessment/questionBank");
const {
  canTakeTaAssessment,
  canViewTaAssessmentResults,
  normalizePhone,
  scoreAnswers,
} = require("../modules/taAssessment/assessment");

const createAnswers = (correctCount) =>
  QUESTIONS.map((question, index) => {
    const optionId =
      index < correctCount
        ? question.correctOptionId
        : question.options.find((option) => option.id !== question.correctOptionId).id;
    return { questionId: question.id, optionId };
  });

describe("TA handbook assessment", () => {
  test("keeps the December 2026 assessment at 30 questions with a 24-answer pass mark", () => {
    expect(ASSESSMENT_CODE).toBe("ta-handbook-2026-12");
    expect(MONTH).toBe("12/2026");
    expect(QUESTIONS).toHaveLength(30);
    expect(PASS_SCORE).toBe(24);
  });

  test("scores a passing attempt on the server", () => {
    const result = scoreAnswers(createAnswers(24));

    expect(result.score).toBe(24);
    expect(result.totalQuestions).toBe(30);
    expect(result.percentage).toBe(80);
    expect(result.passed).toBe(true);
    expect(result.detailedResults).toHaveLength(30);
    expect(result.detailedResults[0]).toEqual(
      expect.objectContaining({
        questionNumber: 1,
        selectedAnswer: expect.any(String),
        correctAnswer: expect.any(String),
        options: expect.arrayContaining([
          expect.objectContaining({ id: expect.any(String), text: expect.any(String) }),
        ]),
      })
    );
  });

  test("keeps the submitted question order in the review results", () => {
    const submittedAnswers = createAnswers(30).reverse();
    const result = scoreAnswers(submittedAnswers);

    expect(result.detailedResults[0].questionId).toBe(
      submittedAnswers[0].questionId
    );
    expect(result.detailedResults[0].questionNumber).toBe(1);
    expect(result.detailedResults[29].questionId).toBe(
      submittedAnswers[29].questionId
    );
  });

  test("marks 23 correct answers as not passed", () => {
    const result = scoreAnswers(createAnswers(23));

    expect(result.score).toBe(23);
    expect(result.passed).toBe(false);
  });

  test.each([
    [["only one answer"], "Phải trả lời đủ"],
    [[...createAnswers(29).slice(0, 29), createAnswers(29)[0]], "không hợp lệ"],
    [[...createAnswers(29).slice(0, 29), { questionId: "unknown", optionId: "0" }], "không hợp lệ"],
  ])("rejects malformed or incomplete submissions", (answers, message) => {
    expect(() => scoreAnswers(answers)).toThrow(message);
  });
});

describe("TA assessment report access", () => {
  const managerPhone = "0912345678";

  test("grants access to administrators", () => {
    expect(canViewTaAssessmentResults({ role: "admin" }, managerPhone)).toBe(true);
  });

  describe("TA assessment eligibility", () => {
    test("requires a student role and a matching normalized phone number", () => {
      const phones = ["0912345678"];
      expect(
        canTakeTaAssessment({ role: "student", phone: "+84 912-345-678" }, phones)
      ).toBe(true);
      expect(canTakeTaAssessment({ role: "student", phone: "0900000000" }, phones)).toBe(
        false
      );
      expect(canTakeTaAssessment({ role: "teacher", phone: "0912345678" }, phones)).toBe(
        false
      );
    });
  });

  test("grants access only to the configured teacher phone", () => {
    expect(
      canViewTaAssessmentResults(
        { role: "teacher", phone: "+84 912-345-678" },
        managerPhone
      )
    ).toBe(true);
    expect(
      canViewTaAssessmentResults(
        { role: "teacher", phone: "0900000000" },
        managerPhone
      )
    ).toBe(false);
  });

  test("does not grant report access to student accounts", () => {
    expect(
      canViewTaAssessmentResults({ role: "student", phone: managerPhone }, managerPhone)
    ).toBe(false);
  });

  test("normalizes Vietnamese international phone prefixes", () => {
    expect(normalizePhone("+84 912 345 678")).toBe("0912345678");
  });
});
