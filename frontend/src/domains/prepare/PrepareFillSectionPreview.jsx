import React, { useState } from "react";
import QuestionDisplayFactory from "../../shared/components/questions/displays/QuestionDisplayFactory";

const PrepareFillSectionPreview = ({
  section,
  startingNumber = 1,
  testType,
  previewId,
}) => {
  const [answers, setAnswers] = useState({});
  const questions = Array.isArray(section?.questions) ? section.questions : [];
  const sectionTitle = String(section?.sectionTitle || "").trim();
  const sectionId = `prepare-fill-preview-${previewId || section?.id || "section"}`;

  const handleAnswerChange = (key, value) => {
    setAnswers((previous) => ({ ...previous, [key]: value }));
  };

  return (
    <section
      aria-label={sectionTitle
        ? `Xem trước giao diện học sinh: ${sectionTitle}`
        : "Xem trước giao diện học sinh"}
      style={styles.container}
    >
      <div style={styles.header}>
        <div>
          <h3 style={styles.title}>Xem trước giao diện học sinh</h3>
          <p style={styles.description}>
            Bài làm thử chỉ hiển thị câu hỏi và ô trả lời; đáp án đúng không hiển thị.
          </p>
        </div>
        {sectionTitle && <span style={styles.sectionBadge}>{sectionTitle}</span>}
      </div>

      {questions.length ? questions.map((question, index) => {
        const questionNumber = startingNumber + index;
        return (
          <div key={index} style={styles.questionCard}>
            <span style={styles.questionNumber}>{questionNumber}</span>
            <div style={styles.questionContent}>
              <QuestionDisplayFactory
                section={{ ...section, id: sectionId, questions: [question] }}
                questionType="fill"
                startingNumber={questionNumber}
                onAnswerChange={handleAnswerChange}
                answers={answers}
                submitted={false}
                testType={testType}
                questionIndex={index}
                inlineFillInput
              />
            </div>
          </div>
        );
      }) : (
        <p style={styles.emptyState}>Chưa có câu hỏi để xem trước.</p>
      )}

      <div style={styles.actions}>
        <button
          type="button"
          onClick={() => setAnswers({})}
          disabled={!Object.keys(answers).length}
          style={{
            ...styles.resetButton,
            opacity: Object.keys(answers).length ? 1 : 0.55,
            cursor: Object.keys(answers).length ? "pointer" : "not-allowed",
          }}
        >
          Xóa câu trả lời thử
        </button>
      </div>
    </section>
  );
};

const styles = {
  container: {
    marginTop: 20,
    padding: 16,
    border: "1px solid #bfdbfe",
    borderRadius: 8,
    background: "#eff6ff",
  },
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    flexWrap: "wrap",
  },
  title: {
    margin: 0,
    color: "#1e3a8a",
    fontSize: 15,
  },
  description: {
    margin: "6px 0 0",
    color: "#475569",
    fontSize: 12,
    lineHeight: 1.5,
  },
  sectionBadge: {
    padding: "5px 9px",
    borderRadius: 999,
    background: "#dbeafe",
    color: "#1d4ed8",
    fontSize: 12,
    fontWeight: 600,
  },
  questionCard: {
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 12,
    padding: "10px 12px",
    border: "1px solid #e2e8f0",
    borderRadius: 8,
    background: "#fff",
  },
  questionNumber: {
    display: "inline-flex",
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    width: 26,
    height: 26,
    borderRadius: "50%",
    background: "#e0e7ff",
    color: "#4338ca",
    fontSize: 12,
    fontWeight: 700,
  },
  questionContent: {
    flex: 1,
    minWidth: 0,
  },
  emptyState: {
    margin: "12px 0 0",
    color: "#64748b",
    fontStyle: "italic",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    marginTop: 12,
  },
  resetButton: {
    padding: "6px 10px",
    border: "1px solid #93c5fd",
    borderRadius: 6,
    background: "#fff",
    color: "#1d4ed8",
    fontSize: 12,
    fontWeight: 600,
  },
};

export default PrepareFillSectionPreview;
