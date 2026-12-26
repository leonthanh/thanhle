import React, { useState } from "react";
import { createPortal } from "react-dom";
import LineIcon from "../../../shared/components/LineIcon";
import "./SubmissionFeedbackModal.css";

// Cửa sổ nhận xét cả bài cho Gateway, Prepare, Orange và General.
export default function SubmissionFeedbackModal({
  studentName,
  summary,
  initialFeedback = "",
  initialReviewer, // bỏ trống (undefined) nếu level không lưu tên người chấm
  pendingEssayCount = 0,
  notice,
  isDarkMode = false,
  onSave,
  onClose,
}) {
  const [text, setText] = useState(initialFeedback);
  const [reviewer, setReviewer] = useState(initialReviewer || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const showReviewer = initialReviewer !== undefined;
  // Để trống chỉ có nghĩa khi đang xóa nhận xét cũ.
  const canSave = !saving && Boolean(text.trim() || initialFeedback.trim());

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await onSave(text.trim(), reviewer.trim());
      onClose();
    } catch (saveError) {
      setError(saveError.message || "Could not save feedback.");
      setSaving(false);
    }
  };

  return createPortal(
    <div className={`submission-feedback ${isDarkMode ? "is-dark" : ""}`} onClick={onClose}>
      <div
        className="submission-feedback__box"
        role="dialog"
        aria-modal="true"
        aria-label="Submission Feedback"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="submission-feedback__header">
          <h3>
            <LineIcon name="feedback" size={18} /> Submission Feedback
          </h3>
          <button type="button" className="submission-feedback__close" aria-label="Close" onClick={onClose}>
            <LineIcon name="close" size={18} />
          </button>
        </div>

        <div className="submission-feedback__info">
          <p><strong>Student:</strong> {studentName || "N/A"}</p>
          {summary ? <p>{summary}</p> : null}
        </div>

        {pendingEssayCount > 0 ? (
          <p className="submission-feedback__warning" role="alert">
            Còn {pendingEssayCount} bài viết chưa chấm. Lưu nhận xét chung thì bài sẽ chuyển sang
            "Reviewed"; thầy cô dùng nút Review Essay để chấm bài viết trước.
          </p>
        ) : null}
        {notice ? <p className="submission-feedback__warning">{notice}</p> : null}

        {showReviewer ? (
          <label className="submission-feedback__field">
            Reviewer
            <input value={reviewer} onChange={(event) => setReviewer(event.target.value)} placeholder="Teacher name..." />
          </label>
        ) : null}
        <label className="submission-feedback__field">
          Feedback
          <textarea
            rows={8}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Write feedback for the student..."
          />
        </label>

        {error ? <p className="submission-feedback__error" role="alert">{error}</p> : null}

        <div className="submission-feedback__actions">
          <button type="button" className="submission-feedback__cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="submission-feedback__save" onClick={save} disabled={!canSave}>
            {saving ? "Saving..." : "Save Feedback"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
