import React, { useCallback, useEffect, useMemo, useState } from "react";
import AdminNavbar from "../../../shared/components/AdminNavbar";
import { apiPath, authFetch } from "../../../shared/utils/api";
import "./TaAssessmentResultsPage.css";

const PAGE_SIZE = 50;

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("vi-VN");
};

const TaAssessmentResultsPage = () => {
  const [report, setReport] = useState(null);
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState("");
  const [expandedAttemptId, setExpandedAttemptId] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  const loadResults = useCallback(async () => {
    setStatus("loading");
    setError("");

    try {
      const response = await authFetch(
        apiPath(`ta-assessments/results?limit=${PAGE_SIZE}&offset=${offset}`)
      );
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 403) {
          setStatus("forbidden");
          return;
        }
        throw new Error(payload?.message || "Không thể tải kết quả đánh giá.");
      }

      setReport(payload);
      setStatus("ready");
    } catch (loadError) {
      console.error("Failed to load TA assessment results:", loadError);
      setError(loadError.message || "Không thể tải kết quả đánh giá.");
      setStatus("error");
    }
  }, [offset]);

  useEffect(() => {
    void loadResults();
  }, [loadResults]);

  const filteredAttempts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const attempts = report?.attempts || [];
    if (!query) return attempts;
    return attempts.filter((attempt) =>
      [attempt.studentName, attempt.studentPhone]
        .some((value) => String(value || "").toLowerCase().includes(query))
    );
  }, [report, search]);

  const total = Number(report?.total || 0);
  const currentPage = Math.floor(offset / PAGE_SIZE) + 1;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const passedCount = Number(report?.passedCount || 0);

  return (
    <>
      <AdminNavbar />
      <main className="taAssessmentResults">
        <header className="taAssessmentResults__header">
          <div>
            <p className="taAssessmentResults__eyebrow">REPORTS · STAR EDU</p>
            <h1>Kết quả Test Sổ tay TA</h1>
            <p className="taAssessmentResults__subtitle">
              {report?.title || "Bài kiểm tra Sổ tay Trợ giảng"} · Tháng{" "}
              {report?.month || "12/2026"}
            </p>
          </div>
          <button
            className="taAssessmentResults__refresh"
            type="button"
            onClick={() => void loadResults()}
            disabled={status === "loading"}
          >
            Làm mới
          </button>
        </header>

        {status === "loading" ? (
          <p className="taAssessmentResults__state" role="status">
            Đang tải kết quả...
          </p>
        ) : null}
        {status === "forbidden" ? (
          <section className="taAssessmentResults__state taAssessmentResults__state--error" role="alert">
            Tài khoản này không có quyền xem kết quả đánh giá trợ giảng.
          </section>
        ) : null}
        {status === "error" ? (
          <section className="taAssessmentResults__state taAssessmentResults__state--error" role="alert">
            {error}
          </section>
        ) : null}

        {status === "ready" ? (
          <>
            <section className="taAssessmentResults__summary" aria-label="Tổng quan kết quả">
              <article>
                <span>Tổng lượt làm</span>
                <strong>{total}</strong>
              </article>
              <article>
                <span>Số lượt đạt</span>
                <strong>{passedCount}</strong>
              </article>
              <article>
                <span>Chưa đạt</span>
                <strong>{Math.max(0, total - passedCount)}</strong>
              </article>
            </section>

            <section className="taAssessmentResults__panel">
              <div className="taAssessmentResults__toolbar">
                <h2>Danh sách bài làm</h2>
                <label>
                  <span className="taAssessmentResults__srOnly">Tìm trợ giảng</span>
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Tìm theo tên hoặc số điện thoại"
                  />
                </label>
              </div>

              {filteredAttempts.length ? (
                <div className="taAssessmentResults__tableWrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Trợ giảng</th>
                        <th>Thời gian</th>
                        <th>Lần làm</th>
                        <th>Điểm</th>
                        <th>Kết quả</th>
                        <th aria-label="Chi tiết" />
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAttempts.map((attempt) => {
                        const expanded = expandedAttemptId === attempt.id;
                        const details = Array.isArray(attempt.detailedResults)
                          ? attempt.detailedResults
                          : [];
                        return (
                          <React.Fragment key={attempt.id}>
                            <tr>
                              <td>
                                <strong>{attempt.studentName}</strong>
                                <span className="taAssessmentResults__phone">
                                  {attempt.studentPhone || "—"}
                                </span>
                              </td>
                              <td>{formatDate(attempt.submittedAt)}</td>
                              <td>{attempt.attemptNumber}</td>
                              <td>
                                {attempt.score}/{attempt.totalQuestions}{" "}
                                <span className="taAssessmentResults__percentage">
                                  ({Number(attempt.percentage).toFixed(1)}%)
                                </span>
                              </td>
                              <td>
                                <span
                                  className={`taAssessmentResults__badge${
                                    attempt.passed
                                      ? " taAssessmentResults__badge--passed"
                                      : " taAssessmentResults__badge--failed"
                                  }`}
                                >
                                  {attempt.passed ? "ĐẠT" : "CHƯA ĐẠT"}
                                </span>
                              </td>
                              <td>
                                <button
                                  className="taAssessmentResults__detailsButton"
                                  type="button"
                                  aria-expanded={expanded}
                                  onClick={() =>
                                    setExpandedAttemptId(expanded ? null : attempt.id)
                                  }
                                >
                                  {expanded ? "Ẩn" : "Chi tiết"}
                                </button>
                              </td>
                            </tr>
                            {expanded ? (
                              <tr className="taAssessmentResults__expandedRow">
                                <td colSpan="6">
                                  <div className="taAssessmentResults__details">
                                    <h3>
                                      Bài làm của {attempt.studentName} · lần{" "}
                                      {attempt.attemptNumber}
                                    </h3>
                                    {details.map((item, index) => (
                                      <article
                                        className={`taAssessmentResults__answer${
                                          item.isCorrect
                                            ? " taAssessmentResults__answer--correct"
                                            : " taAssessmentResults__answer--wrong"
                                        }`}
                                        key={item.questionId}
                                      >
                                        <span className="taAssessmentResults__answerRef">
                                          Câu {index + 1} · {item.reference}
                                        </span>
                                        <p className="taAssessmentResults__question">
                                          {item.prompt}
                                        </p>
                                        <p>Trợ giảng chọn: {item.selectedAnswer}</p>
                                        <p>Đáp án đúng: {item.correctAnswer}</p>
                                        <p className="taAssessmentResults__explanation">
                                          {item.explanation}
                                        </p>
                                      </article>
                                    ))}
                                  </div>
                                </td>
                              </tr>
                            ) : null}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="taAssessmentResults__empty">
                  {search ? "Không tìm thấy bài làm phù hợp." : "Chưa có bài làm nào."}
                </p>
              )}

              <div className="taAssessmentResults__pagination">
                <span>
                  Trang {currentPage}/{pageCount}
                </span>
                <div>
                  <button
                    type="button"
                    disabled={offset === 0}
                    onClick={() => {
                      setExpandedAttemptId(null);
                      setOffset((current) => Math.max(0, current - PAGE_SIZE));
                    }}
                  >
                    Trước
                  </button>
                  <button
                    type="button"
                    disabled={offset + PAGE_SIZE >= total}
                    onClick={() => {
                      setExpandedAttemptId(null);
                      setOffset((current) => current + PAGE_SIZE);
                    }}
                  >
                    Sau
                  </button>
                </div>
              </div>
            </section>
          </>
        ) : null}
      </main>
    </>
  );
};

export default TaAssessmentResultsPage;
