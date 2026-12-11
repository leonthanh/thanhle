import React, { useState } from "react";
import PictureVocabularyFillDisplay from "../displays/PictureVocabularyFillDisplay";
import { resolveOneDriveImageUrl } from "../../../utils/oneDriveImageUrls";

const EMPTY_EXAMPLE = { imageUrl: "", correctAnswer: "" };

const PictureVocabularyFillEditor = ({
  question = {},
  onChange,
  startingNumber = 1,
}) => {
  const example = question.example || EMPTY_EXAMPLE;
  const items = Array.isArray(question.items) ? question.items : [];
  const [previewAnswers, setPreviewAnswers] = useState({});

  const updateExample = (field, value) => {
    onChange("example", { ...example, [field]: value });
  };

  const updateItem = (index, field, value) => {
    onChange("items", items.map((item, itemIndex) => (
      itemIndex === index ? { ...item, [field]: value } : item
    )));
  };

  const addItem = () => {
    onChange("items", [...items, { imageUrl: "", correctAnswer: "" }]);
  };

  const removeItem = (index) => {
    if (items.length <= 1) return;
    onChange("items", items.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div>
          <strong style={styles.title}>Điền từ vựng theo hình - PET-PP</strong>
          <div style={styles.help}>
            Dùng URL ảnh công khai; với OneDrive, chọn Anyone with the link, quyền xem và không giới hạn tải xuống. Ví dụ minh họa không tính điểm.
          </div>
        </div>
        <span style={styles.count}>{items.length} câu</span>
      </header>

      <label style={styles.label}>
        Hướng dẫn bài
        <textarea
          aria-label="Hướng dẫn bài"
          value={question.instruction || ""}
          onChange={(event) => onChange("instruction", event.target.value)}
          placeholder={'Write the correct sports, use "do/go/play".'}
          rows={2}
          style={styles.textarea}
        />
      </label>

      <section style={styles.exampleCard} aria-label="Ví dụ không tính điểm">
        <strong style={styles.exampleTitle}>Ví dụ (không tính điểm)</strong>
        <label style={styles.label}>
          URL ảnh/GIF ví dụ
          <input
            type="url"
            aria-label="URL ảnh/GIF ví dụ"
            value={example.imageUrl || ""}
            onChange={(event) => updateExample("imageUrl", event.target.value)}
            placeholder="https://example.com/badminton.gif"
            style={styles.input}
          />
        </label>
        {example.imageUrl && (
          <img
            src={resolveOneDriveImageUrl(example.imageUrl)}
            alt="Ảnh ví dụ"
            style={styles.exampleImage}
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        )}
        <label style={styles.label}>
          Đáp án ví dụ
          <input
            type="text"
            aria-label="Đáp án ví dụ"
            value={example.correctAnswer || ""}
            onChange={(event) => updateExample("correctAnswer", event.target.value)}
            placeholder="play badminton"
            style={styles.input}
          />
        </label>
      </section>

      <div style={styles.items}>
        {items.map((item, index) => (
          <section key={index} style={styles.itemCard}>
            <div style={styles.itemHeader}>
              <strong>Câu {startingNumber + index}</strong>
              <button
                type="button"
                onClick={() => removeItem(index)}
                disabled={items.length <= 1}
                style={styles.removeButton(items.length <= 1)}
              >
                Xóa
              </button>
            </div>
            <label style={styles.label}>
              URL ảnh/GIF
              <input
                type="url"
                aria-label={`URL ảnh/GIF câu ${startingNumber + index}`}
                value={item.imageUrl || ""}
                onChange={(event) => updateItem(index, "imageUrl", event.target.value)}
                placeholder="https://example.com/sport-picture.jpg"
                style={styles.input}
              />
            </label>
            {item.imageUrl && (
              <img
                src={resolveOneDriveImageUrl(item.imageUrl)}
                alt={`Ảnh câu ${startingNumber + index}`}
                style={styles.itemImage}
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            )}
            <label style={styles.label}>
              Đáp án đúng
              <input
                type="text"
                aria-label={`Đáp án đúng câu ${startingNumber + index}`}
                value={item.correctAnswer || ""}
                onChange={(event) => updateItem(index, "correctAnswer", event.target.value)}
                placeholder="go snowboarding"
                style={styles.answerInput}
              />
            </label>
          </section>
        ))}
      </div>

      <button type="button" onClick={addItem} style={styles.addButton}>
        + Thêm hình/câu
      </button>

      <section aria-label="Xem trước học sinh" style={styles.preview}>
        <h3 style={styles.previewTitle}>Xem trước giao diện học sinh</h3>
        <PictureVocabularyFillDisplay
          section={{ id: "picture-vocabulary-preview", questions: [question] }}
          startingNumber={startingNumber}
          onAnswerChange={(key, value) => {
            setPreviewAnswers((current) => ({ ...current, [key]: value }));
          }}
          answers={previewAnswers}
          submitted={false}
        />
      </section>
    </div>
  );
};

const styles = {
  container: { display: "grid", gap: 14 },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 },
  title: { color: "#1e3a8a", fontSize: 15 },
  help: { marginTop: 4, color: "#64748b", fontSize: 12, lineHeight: 1.5 },
  count: { flexShrink: 0, borderRadius: 999, padding: "5px 10px", background: "#eff6ff", color: "#1d4ed8", fontSize: 12, fontWeight: 700 },
  label: { display: "block", marginBottom: 8, color: "#374151", fontSize: 12, fontWeight: 600 },
  input: { display: "block", width: "100%", boxSizing: "border-box", marginTop: 5, padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: 6, fontSize: 13 },
  textarea: { display: "block", width: "100%", boxSizing: "border-box", marginTop: 5, padding: "8px 10px", border: "1px solid #cbd5e1", borderRadius: 6, fontSize: 13, fontFamily: "inherit", resize: "vertical" },
  answerInput: { display: "block", width: "100%", boxSizing: "border-box", marginTop: 5, padding: "8px 10px", border: "1px solid #86efac", borderRadius: 6, background: "#f0fdf4", fontSize: 13 },
  exampleCard: { display: "grid", gap: 8, padding: 14, border: "1px solid #fde68a", borderRadius: 8, background: "#fffbeb" },
  exampleTitle: { marginBottom: 2, color: "#92400e", fontSize: 13 },
  exampleImage: { width: "100%", maxWidth: 240, height: 150, objectFit: "contain", border: "1px solid #e5e7eb", borderRadius: 6, background: "#fff" },
  items: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 },
  itemCard: { padding: 12, border: "1px solid #e2e8f0", borderRadius: 8, background: "#fff" },
  itemHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, color: "#1f2937" },
  itemImage: { display: "block", width: "100%", height: 170, marginBottom: 10, objectFit: "contain", border: "1px solid #e5e7eb", borderRadius: 6, background: "#f8fafc" },
  removeButton: (disabled) => ({ border: 0, borderRadius: 5, padding: "5px 9px", background: disabled ? "#e5e7eb" : "#fee2e2", color: disabled ? "#9ca3af" : "#b91c1c", cursor: disabled ? "not-allowed" : "pointer" }),
  addButton: { justifySelf: "start", border: 0, borderRadius: 6, padding: "8px 12px", background: "#16a34a", color: "#fff", fontWeight: 700, cursor: "pointer" },
  preview: { padding: 14, border: "1px solid #bbf7d0", borderRadius: 8, background: "#f0fdf4" },
  previewTitle: { margin: "0 0 10px", color: "#166534", fontSize: 14 },
};

export default PictureVocabularyFillEditor;
