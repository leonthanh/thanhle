import React, { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import StudentNavbar from "../../../shared/components/StudentNavbar";
import { apiPath, authFetch, getStoredUser, hostPath } from "../../../shared/utils/api";
import "./TaAssessmentPage.css";

const shuffle = (items) => {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
};

const prepareQuestions = (questions, previousOrder = []) => {
  const shuffled = shuffle(questions || []);
  const repeatedOrder =
    shuffled.length > 1 &&
    shuffled.length === previousOrder.length &&
    shuffled.every((question, index) => question.id === previousOrder[index]);

  if (repeatedOrder) {
    [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
  }

  return shuffled.map((question) => ({
    ...question,
    options: shuffle(question.options || []),
  }));
};

const QUESTION_GROUP_SIZE = 10;

const FlagIcon = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M5 21V4" />
    <path d="M5 4h13l-2.5 4L18 12H5" />
  </svg>
);

const TaAssessmentPage = () => {
  const user = getStoredUser();
  const [assessment, setAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [flaggedQuestions, setFlaggedQuestions] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [attemptNumber, setAttemptNumber] = useState(1);
  const [result, setResult] = useState(null);
  const [phase, setPhase] = useState("loading");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const answeredCount = useMemo(
    () => Object.keys(answers).length,
    [answers]
  );

  useEffect(() => {
    if (user?.role !== "student") return undefined;

    let active = true;
    authFetch(apiPath("ta-assessments/questions"))
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(payload?.message || "Không thể tải bài đánh giá.");
        }
        if (!Array.isArray(payload?.questions) || !payload.questions.length) {
          throw new Error("Bài đánh giá hiện chưa có câu hỏi.");
        }
        if (!active) return;

        setAssessment(payload);
        setQuestions(prepareQuestions(payload.questions));
        setAttemptNumber(Number(payload.attemptNumber) || 1);
        setPhase("intro");
      })
      .catch((loadError) => {
        if (!active) return;
        console.error("Failed to load TA assessment:", loadError);
        setError(loadError.message || "Không thể tải bài đánh giá.");
        setPhase("error");
      });

    return () => {
      active = false;
    };
  }, [user?.role]);

  if (user?.role !== "student") {
    return <Navigate to={user?.role === "admin" ? "/admin" : "/login"} replace />;
  }

  const startAttempt = () => {
    const sourceQuestions = assessment?.questions?.length
      ? assessment.questions
      : questions;
    setQuestions(
      prepareQuestions(
        sourceQuestions,
        questions.map((question) => question.id)
      )
    );
    setAnswers({});
    setFlaggedQuestions({});
    setCurrentQuestionIndex(0);
    setResult(null);
    setError("");
    setPhase("quiz");
  };

  const submitAttempt = async () => {
    const unanswered = questions
      .map((question, index) => (answers[question.id] ? null : index + 1))
      .filter(Boolean);

    if (unanswered.length) {
      setError(`Anh/chị chưa trả lời câu: ${unanswered.join(", ")}.`);
      setCurrentQuestionIndex(unanswered[0] - 1);
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const response = await authFetch(apiPath("ta-assessments/attempts"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: questions.map((question) => ({
            questionId: question.id,
            optionId: answers[question.id],
          })),
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload?.message || "Không thể lưu kết quả bài làm.");
      }

      setResult(payload.attempt);
      setAttemptNumber((Number(payload?.attempt?.attemptNumber) || attemptNumber) + 1);
      setPhase("result");
    } catch (submitError) {
      console.error("Failed to submit TA assessment:", submitError);
      setError(submitError.message || "Không thể lưu kết quả bài làm.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleQuestionFlag = (questionId) => {
    setFlaggedQuestions((current) => ({
      ...current,
      [questionId]: !current[questionId],
    }));
  };

  const renderQuestion = (question, index) => (
    <article className="taAssessmentPage__question" key={question.id}>
      <header className="taAssessmentPage__questionHeader">
        <span className="taAssessmentPage__questionNumber">
          Câu {index + 1}/{questions.length}
        </span>
        <button
          className={`taAssessmentPage__flagButton${
            flaggedQuestions[question.id] ? " taAssessmentPage__flagButton--active" : ""
          }`}
          type="button"
          aria-pressed={Boolean(flaggedQuestions[question.id])}
          aria-label={`${flaggedQuestions[question.id] ? "Bỏ đánh dấu" : "Đánh dấu"} câu ${
            index + 1
          } để xem lại`}
          onClick={() => toggleQuestionFlag(question.id)}
        >
          <FlagIcon className="taAssessmentPage__flagIcon" />
          <span>{flaggedQuestions[question.id] ? "Đã đánh dấu" : "Đánh dấu xem lại"}</span>
        </button>
      </header>
      <h2 className="taAssessmentPage__prompt" id="ta-assessment-question-prompt">
        {question.prompt}
      </h2>
      <div
        className="taAssessmentPage__options"
        role="radiogroup"
        aria-labelledby="ta-assessment-question-prompt"
      >
        {question.options.map((option, optionIndex) => (
          <label
            className={`taAssessmentPage__option${
              answers[question.id] === option.id
                ? " taAssessmentPage__option--selected"
                : ""
            }`}
            key={option.id}
          >
            <input
              type="radio"
              name={question.id}
              value={option.id}
              checked={answers[question.id] === option.id}
              onChange={() =>
                setAnswers((current) => ({
                  ...current,
                  [question.id]: option.id,
                }))
              }
            />
            <span className="taAssessmentPage__optionLetter">
              {String.fromCharCode(65 + optionIndex)}
            </span>
            <span>{option.text}</span>
          </label>
        ))}
      </div>
    </article>
  );
  const currentQuestion = questions[currentQuestionIndex] || null;
  const questionGroupCount = Math.ceil(questions.length / QUESTION_GROUP_SIZE);
  const currentQuestionGroup = Math.floor(currentQuestionIndex / QUESTION_GROUP_SIZE);
  const groupStartIndex = currentQuestionGroup * QUESTION_GROUP_SIZE;
  const groupQuestions = questions.slice(
    groupStartIndex,
    groupStartIndex + QUESTION_GROUP_SIZE
  );

  return (
    <>
      <StudentNavbar />
      <main className="taAssessmentPage" data-theme="light">
        <header className="taAssessmentPage__header">
          <div className="taAssessmentPage__brand" aria-label="Star Edu">
            <img
              className="taAssessmentPage__logo"
              src={hostPath("uploads/staredu.jpg")}
              alt=""
            />
            <span>STAR EDU</span>
          </div>
          <p className="taAssessmentPage__eyebrow">ĐÁNH GIÁ TRỢ GIẢNG</p>
          <h1>{assessment?.title || "Bài kiểm tra Sổ tay Trợ giảng"}</h1>
          <p className="taAssessmentPage__intro">
            Trung tâm Anh ngữ Star Edu · {assessment?.totalQuestions || 30} câu ·
            cần đúng tối thiểu{" "}
            <strong>
              {assessment?.passScore || 24}/{assessment?.totalQuestions || 30} câu
              (80%)
            </strong>{" "}
            để đạt.
          </p>
        </header>

        {phase === "loading" ? (
          <p className="taAssessmentPage__status" role="status">
            Đang tải bài đánh giá...
          </p>
        ) : null}

        {phase === "error" ? (
          <section className="taAssessmentPage__card taAssessmentPage__error" role="alert">
            {error}
          </section>
        ) : null}

        {phase === "intro" ? (
          <section className="taAssessmentPage__card">
            <h2>Thông tin trợ giảng</h2>
            <p className="taAssessmentPage__identity">
              {user.name || user.fullName || "Trợ giảng"}
            </p>
            <p className="taAssessmentPage__muted">
              Bài làm được lưu cùng tài khoản của anh/chị. Hãy hoàn thành tất cả
              câu hỏi trước khi nộp.
            </p>
            <button
              className="taAssessmentPage__primaryButton"
              type="button"
              onClick={startAttempt}
            >
              Bắt đầu làm bài
            </button>
          </section>
        ) : null}

        {phase === "quiz" ? (
          <section className="taAssessmentPage__quiz">
            <div className="taAssessmentPage__progress" role="status" aria-live="polite">
              <span>
                Câu {currentQuestionIndex + 1}/{questions.length} · Tháng{" "}
                {assessment.month} · Lần làm thứ {attemptNumber} · Đã trả lời{" "}
                {answeredCount}/{questions.length}
              </span>
            </div>
            {error ? (
              <p className="taAssessmentPage__error" role="alert">
                {error}
              </p>
            ) : null}
            {currentQuestion ? renderQuestion(currentQuestion, currentQuestionIndex) : null}
            <nav className="taAssessmentPage__bottomNav" aria-label="Điều hướng câu hỏi">
              <div className="taAssessmentPage__bottomNavInner">
                <div className="taAssessmentPage__questionGroups" aria-label="Nhóm câu hỏi">
                  {Array.from({ length: questionGroupCount }, (_value, groupIndex) => {
                    const startIndex = groupIndex * QUESTION_GROUP_SIZE;
                    const endIndex = Math.min(
                      questions.length,
                      startIndex + QUESTION_GROUP_SIZE
                    );
                    const group = questions.slice(startIndex, endIndex);
                    const answeredInGroup = group.filter(
                      (question) => answers[question.id]
                    ).length;
                    const flaggedInGroup = group.filter(
                      (question) => flaggedQuestions[question.id]
                    ).length;

                    return (
                      <button
                        className={`taAssessmentPage__questionGroup${
                          currentQuestionGroup === groupIndex
                            ? " taAssessmentPage__questionGroup--active"
                            : ""
                        }`}
                        key={groupIndex}
                        type="button"
                        aria-pressed={currentQuestionGroup === groupIndex}
                        onClick={() => {
                          const firstUnanswered = group.findIndex(
                            (question) => !answers[question.id]
                          );
                          setCurrentQuestionIndex(
                            firstUnanswered === -1
                              ? startIndex
                              : startIndex + firstUnanswered
                          );
                          setError("");
                        }}
                        disabled={isSubmitting}
                      >
                        <span>
                          {startIndex + 1}–{endIndex}
                        </span>
                        <span className="taAssessmentPage__questionGroupMeta">
                          {answeredInGroup}/{group.length}
                          {flaggedInGroup ? ` · ${flaggedInGroup} cờ` : ""}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="taAssessmentPage__questionNumbers" aria-label="Chọn câu trong nhóm">
                  {groupQuestions.map((question, offset) => {
                    const index = groupStartIndex + offset;
                    const isFlagged = Boolean(flaggedQuestions[question.id]);
                    const isAnswered = Boolean(answers[question.id]);

                    return (
                      <button
                        className={`taAssessmentPage__questionNumberButton${
                          isAnswered
                            ? " taAssessmentPage__questionNumberButton--answered"
                            : ""
                        }${
                          isFlagged
                            ? " taAssessmentPage__questionNumberButton--flagged"
                            : ""
                        }${
                          currentQuestionIndex === index
                            ? " taAssessmentPage__questionNumberButton--active"
                            : ""
                        }`}
                        key={question.id}
                        type="button"
                        aria-label={`Câu ${index + 1}${isAnswered ? ", đã trả lời" : ", chưa trả lời"}${
                          isFlagged ? ", đã đánh dấu xem lại" : ""
                        }`}
                        aria-current={currentQuestionIndex === index ? "step" : undefined}
                        onClick={() => {
                          setCurrentQuestionIndex(index);
                          setError("");
                        }}
                        disabled={isSubmitting}
                      >
                        <span>{index + 1}</span>
                        {isFlagged ? (
                          <FlagIcon className="taAssessmentPage__questionFlagIcon" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
                <div className="taAssessmentPage__navControls">
                  <button
                    className="taAssessmentPage__navButton"
                    type="button"
                    onClick={() => {
                      setCurrentQuestionIndex((index) => Math.max(0, index - 1));
                      setError("");
                    }}
                    disabled={currentQuestionIndex === 0 || isSubmitting}
                  >
                    ← Trước
                  </button>
                  <span className="taAssessmentPage__navSummary">
                    Câu {currentQuestionIndex + 1}/{questions.length}
                  </span>
                  <button
                    className="taAssessmentPage__navButton"
                    type="button"
                    onClick={() => {
                      setCurrentQuestionIndex((index) =>
                        Math.min(questions.length - 1, index + 1)
                      );
                      setError("");
                    }}
                    disabled={currentQuestionIndex === questions.length - 1 || isSubmitting}
                  >
                    Tiếp →
                  </button>
                  <button
                    className="taAssessmentPage__primaryButton taAssessmentPage__submitButton"
                    type="button"
                    onClick={submitAttempt}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Đang nộp..." : "Nộp bài"}
                  </button>
                </div>
              </div>
            </nav>
          </section>
        ) : null}

        {phase === "result" && result ? (
          <section className="taAssessmentPage__card taAssessmentPage__result" aria-live="polite">
            <p
              className={`taAssessmentPage__score${
                result.passed ? " taAssessmentPage__score--passed" : " taAssessmentPage__score--failed"
              }`}
            >
              {result.score}/{result.totalQuestions}
            </p>
            <h2 className={result.passed ? "taAssessmentPage__passed" : "taAssessmentPage__failed"}>
              {result.passed
                ? "ĐẠT – Chúc mừng anh/chị!"
                : `CHƯA ĐẠT – cần tối thiểu ${assessment.passScore}/${result.totalQuestions} câu (80%)`}
            </h2>
            <p>
              Tỷ lệ đúng: <strong>{Number(result.percentage).toFixed(1)}%</strong>
            </p>
            <p>
              Lần làm thứ {result.attemptNumber} ·{" "}
              {new Date(result.submittedAt).toLocaleString("vi-VN")}
            </p>
            {result.passed ? null : (
              <p className="taAssessmentPage__failed">
                Anh/chị chưa đạt; hãy đọc lại các mục bên dưới rồi làm lại bài.
              </p>
            )}

            {result.questionResults?.length ? (
              <>
                <div className="taAssessmentPage__review">
                  <h3 className="taAssessmentPage__reviewTitle">
                    Chi tiết câu trả lời ({result.questionResults.length})
                  </h3>
                  <div className="taAssessmentPage__reviewGrid">
                    {result.questionResults.map((item, index) => (
                      <article
                        className="taAssessmentPage__reviewItem"
                        id={`ta-assessment-result-question-${index + 1}`}
                        key={item.questionId}
                      >
                        <p className="taAssessmentPage__reference">
                          Câu {item.questionNumber || index + 1} · {item.reference}
                        </p>
                        <h4>{item.prompt}</h4>
                        {Array.isArray(item.options) ? (
                          <ul className="taAssessmentPage__reviewOptions">
                            {item.options.map((option, optionIndex) => {
                              const selected = option.id === item.selectedOptionId;
                              return (
                                <li
                                  className={`taAssessmentPage__reviewOption${
                                    selected
                                      ? " taAssessmentPage__reviewOption--selected"
                                      : ""
                                  }`}
                                  key={option.id}
                                >
                                  <span>
                                    {String.fromCharCode(65 + optionIndex)}. {option.text}
                                  </span>
                                  {selected ? <strong>Anh/chị chọn</strong> : null}
                                </li>
                              );
                            })}
                          </ul>
                        ) : null}
                        <p>Anh/chị chọn: {item.selectedAnswer}</p>
                      </article>
                    ))}
                  </div>
                </div>
                <nav
                  className="taAssessmentPage__resultNav"
                  aria-label="Đi đến câu hỏi trong kết quả"
                >
                  <div className="taAssessmentPage__resultNavInner">
                    <span>Đi đến câu</span>
                    <div className="taAssessmentPage__resultNumbers">
                      {result.questionResults.map((item, index) => (
                        <a
                          className="taAssessmentPage__resultNumber"
                          href={`#ta-assessment-result-question-${index + 1}`}
                          aria-label={`Đi đến câu ${item.questionNumber || index + 1}`}
                          key={item.questionId}
                        >
                          {item.questionNumber || index + 1}
                        </a>
                      ))}
                    </div>
                  </div>
                </nav>
              </>
            ) : (
              <p className="taAssessmentPage__passed">Không có chi tiết câu trả lời.</p>
            )}

            {result.passed ? null : (
              <button
                className="taAssessmentPage__primaryButton"
                type="button"
                onClick={startAttempt}
              >
                Làm lại bài
              </button>
            )}
          </section>
        ) : null}
      </main>
    </>
  );
};

export default TaAssessmentPage;
