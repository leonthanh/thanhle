const { PASS_SCORE, QUESTIONS } = require("./questionBank");

const createValidationError = (message) => {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
};

const normalizePhone = (value) => {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.startsWith("84") ? `0${digits.slice(2)}` : digits;
};

const canViewTaAssessmentResults = (
  user,
  managerPhone = process.env.TA_ASSESSMENT_REPORT_MANAGER_PHONE
) => {
  if (user?.role === "admin") return true;
  if (user?.role !== "teacher") return false;

  const configuredPhone = normalizePhone(managerPhone);
  return Boolean(configuredPhone && normalizePhone(user.phone) === configuredPhone);
};

const canTakeTaAssessment = (user, eligiblePhones = []) =>
  user?.role === "student" &&
  Boolean(normalizePhone(user.phone)) &&
  eligiblePhones.some((phone) => normalizePhone(phone) === normalizePhone(user.phone));

const scoreAnswers = (answers) => {
  if (!Array.isArray(answers) || answers.length !== QUESTIONS.length) {
    throw createValidationError(`Phải trả lời đủ ${QUESTIONS.length} câu hỏi.`);
  }

  const questionsById = new Map(QUESTIONS.map((question) => [question.id, question]));
  const answersByQuestionId = new Map();

  answers.forEach((answer) => {
    const questionId = String(answer?.questionId || "");
    const optionId = String(answer?.optionId ?? "");
    const question = questionsById.get(questionId);

    if (!question || answersByQuestionId.has(questionId)) {
      throw createValidationError("Danh sách câu trả lời không hợp lệ.");
    }

    if (!question.options.some((option) => option.id === optionId)) {
      throw createValidationError("Có câu trả lời không hợp lệ.");
    }

    answersByQuestionId.set(questionId, optionId);
  });

  const detailedResults = answers.map((answer, index) => {
    const question = questionsById.get(String(answer.questionId));
    const selectedOptionId = answersByQuestionId.get(question.id);
    const selectedOption = question.options.find(
      (option) => option.id === selectedOptionId
    );
    const correctOption = question.options.find(
      (option) => option.id === question.correctOptionId
    );

    return {
      questionId: question.id,
      questionNumber: index + 1,
      reference: question.reference,
      prompt: question.prompt,
      options: question.options.map(({ id, text }) => ({ id, text })),
      selectedOptionId,
      selectedAnswer: selectedOption.text,
      correctOptionId: question.correctOptionId,
      correctAnswer: correctOption.text,
      isCorrect: selectedOptionId === question.correctOptionId,
      explanation: question.explanation,
    };
  });

  const score = detailedResults.filter((result) => result.isCorrect).length;
  const totalQuestions = QUESTIONS.length;

  return {
    score,
    totalQuestions,
    percentage: Number(((score / totalQuestions) * 100).toFixed(1)),
    passed: score >= PASS_SCORE,
    detailedResults,
  };
};

module.exports = {
  canTakeTaAssessment,
  canViewTaAssessmentResults,
  normalizePhone,
  scoreAnswers,
};
