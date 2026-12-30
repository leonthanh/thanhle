import React from "react";
import { ItemFlag } from '../../flags/QuestionFlags';
import { hostPath } from "../../../utils/api";
import { resolveOneDriveImageUrl } from "../../../utils/oneDriveImageUrls";

const normalize = (value) => String(value || "").normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");
const acceptedAnswers = (value) => (
  Array.isArray(value)
    ? value.map(normalize).filter(Boolean)
    : String(value || "").split(/[|/]/).map(normalize).filter(Boolean)
);

const resolveImageUrl = (value) => {
  const url = String(value || "").trim();
  if (/^https?:\/\//i.test(url)) return resolveOneDriveImageUrl(url);
  if (url.startsWith("/")) return hostPath(url);
  return "";
};

const PictureVocabularyFillDisplay = ({
  section,
  startingNumber = 1,
  onAnswerChange,
  answers = {},
  submitted = false,
  isPrepare = false,
}) => {
  const question = section?.questions?.[0] || {};
  const items = Array.isArray(question.items) ? question.items : [];
  const example = question.example || {};
  const prefix = section?.id || "picture-vocabulary";

  return (
    <div style={styles.container}>
      {question.instruction && <p style={styles.instruction}>{question.instruction}</p>}

      {(example.imageUrl || example.correctAnswer) && (
        <div style={styles.example}>
          <strong>Example:</strong>
          {resolveImageUrl(example.imageUrl) && (
            <img
              src={resolveImageUrl(example.imageUrl)}
              alt="Example"
              style={styles.exampleImage}
            />
          )}
          {example.correctAnswer && <span>{example.correctAnswer}</span>}
        </div>
      )}

      <div className="picture-vocabulary-fill-grid" style={styles.grid}>
        {items.map((item, index) => {
          const number = startingNumber + index;
          const answerKey = `${prefix}-${index}`;
          const answer = String(answers[answerKey] || "");
          const correct = acceptedAnswers(item.correctAnswer).includes(normalize(answer));

          return (
            <article key={index} id={`question-${number}`} style={styles.card}>
              <ItemFlag questionNumber={number} />
              {isPrepare ? (
                <span className="prepare-question-number-badge">{number}</span>
              ) : (
                <div style={styles.number}>{number}.</div>
              )}
              {resolveImageUrl(item.imageUrl) ? (
                <img
                  src={resolveImageUrl(item.imageUrl)}
                  alt={`Question ${number}`}
                  style={styles.image}
                />
              ) : (
                <div style={styles.missingImage}>Image</div>
              )}
              <input
                type="text"
                aria-label={`Question ${number}, answer`}
                value={answer}
                disabled={submitted}
                onChange={(event) => onAnswerChange(answerKey, event.target.value)}
                placeholder="Write the sport"
                style={{
                  ...styles.answer,
                  ...(submitted ? {
                    background: correct ? "#dcfce7" : "#fee2e2",
                    borderColor: correct ? "#22c55e" : "#ef4444",
                  } : {}),
                }}
              />
              {submitted && !correct && item.correctAnswer && (
                <div style={styles.correctAnswer}>
                  Correct answer: <strong>{String(item.correctAnswer).split(/[|/]/)[0].trim()}</strong>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};

const styles = {
  container: { width: "100%", maxWidth: 1000, margin: "0 auto", padding: 16, background: "#fff", borderRadius: 10, boxSizing: "border-box" },
  instruction: { margin: "0 0 16px", color: "#1f2937", fontWeight: 700, lineHeight: 1.6 },
  example: { display: "flex", alignItems: "center", gap: 10, marginBottom: 18, padding: "10px 12px", border: "1px solid #fde68a", borderRadius: 8, background: "#fffbeb", color: "#374151" },
  exampleImage: { width: 110, height: 80, objectFit: "contain", borderRadius: 6, background: "#fff" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 },
  card: { position: "relative", display: "flex", flexDirection: "column", alignItems: "stretch", gap: 8, padding: 10, border: "1px solid #e2e8f0", borderRadius: 9, background: "#fff" },
  number: { color: "#1f2937", fontWeight: 700 },
  image: { width: "100%", height: 145, objectFit: "contain", borderRadius: 6, background: "#f8fafc" },
  missingImage: { display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: 145, borderRadius: 6, background: "#f1f5f9", color: "#94a3b8" },
  answer: { width: "100%", boxSizing: "border-box", padding: "8px 10px", border: "1px solid #94a3b8", borderRadius: 6, fontSize: 14 },
  correctAnswer: { color: "#166534", fontSize: 12 },
};

export default PictureVocabularyFillDisplay;
