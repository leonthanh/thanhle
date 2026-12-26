import React from "react";
import LineIcon from "../../../shared/components/LineIcon";
import "./SubmissionRowActions.css";

// Bộ nút dùng chung cho mọi trang bài nộp (IX, Gateway, Prepare, Orange, General).
// Đổi tên, màu hay thứ tự nút thì sửa ở đây và file .css cạnh bên.
// Nút nào không truyền hàm/đường dẫn thì không hiện.
export default function SubmissionRowActions({
  onDetails,
  detailsLink, // phần tử <Link> nếu trang muốn mở bằng đường dẫn
  onFeedback,
  hasFeedback = false,
  onReviewEssay,
  pendingEssayCount = 0,
  reviewEssayLoading = false,
  onDelete,
  deleting = false,
  deleteDisabled = false,
  children, // nút riêng của trang, vd cộng thêm giờ
}) {
  return (
    <div className="submission-actions admin-action-buttons">
      {detailsLink
        ? React.cloneElement(
            detailsLink,
            { className: "submission-actions__button submission-actions__button--details" },
            <LineIcon name="eye" size={14} />,
            <span>Details</span>
          )
        : null}
      {onDetails ? (
        <button
          type="button"
          className="submission-actions__button submission-actions__button--details"
          onClick={onDetails}
          title="View answer details"
        >
          <LineIcon name="eye" size={14} />
          <span>Details</span>
        </button>
      ) : null}
      {onFeedback ? (
        <button
          type="button"
          className="submission-actions__button submission-actions__button--feedback"
          onClick={onFeedback}
          title={hasFeedback ? "Edit feedback" : "Add feedback"}
        >
          <LineIcon name="feedback" size={14} />
          <span>Feedback</span>
          {hasFeedback ? <span aria-hidden="true">✓</span> : null}
        </button>
      ) : null}
      {onReviewEssay ? (
        <button
          type="button"
          className="submission-actions__button submission-actions__button--essay"
          onClick={onReviewEssay}
        >
          <LineIcon name="review" size={14} />
          <span>{reviewEssayLoading ? "Loading..." : "Review Essay"}</span>
          <span className="submission-actions__count">{pendingEssayCount}</span>
        </button>
      ) : null}
      {children}
      {onDelete ? (
        <button
          type="button"
          className="submission-actions__button submission-actions__button--delete"
          onClick={onDelete}
          disabled={deleting || deleteDisabled}
          title="Delete submission permanently"
        >
          <LineIcon name="trash" size={14} />
          <span>{deleting ? "Deleting..." : "Delete"}</span>
        </button>
      ) : null}
    </div>
  );
}
