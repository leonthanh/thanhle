import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminNavbar from "../../../shared/components/AdminNavbar";
import { apiPath, authFetch } from "../../../shared/utils/api";
import {
  createTaPhoneTemplate,
  parseTaPhoneWorkbook,
} from "./taAssessmentAccessExcel";
import "./TaAssessmentResultsPage.css";

const PAGE_SIZE = 50;

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("vi-VN");
};

const TaAssessmentResultsPage = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deletingAttemptId, setDeletingAttemptId] = useState(null);
  const [detailAttempt, setDetailAttempt] = useState(null);
  const [detailStatus, setDetailStatus] = useState("loading");
  const [detailError, setDetailError] = useState("");
  const [eligiblePhones, setEligiblePhones] = useState([]);
  const [phoneInput, setPhoneInput] = useState("");
  const [accessStatus, setAccessStatus] = useState("loading");
  const [accessError, setAccessError] = useState("");
  const [isSavingAccess, setIsSavingAccess] = useState(false);
  const [removingPhone, setRemovingPhone] = useState("");
  const [isImportingExcel, setIsImportingExcel] = useState(false);
  const [importMessage, setImportMessage] = useState("");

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
    if (!attemptId) void loadResults();
  }, [attemptId, loadResults]);

  useEffect(() => {
    if (!attemptId) return undefined;

    let active = true;
    setDetailAttempt(null);
    setDetailStatus("loading");
    setDetailError("");

    authFetch(apiPath(`ta-assessments/results/${encodeURIComponent(attemptId)}`))
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(payload?.message || "Không thể tải chi tiết bài làm.");
        }
        if (!Array.isArray(payload?.attempt?.detailedResults)) {
          throw new Error("Dữ liệu chi tiết bài làm không hợp lệ.");
        }
        if (!active) return;
        setDetailAttempt(payload.attempt);
        setDetailStatus("ready");
      })
      .catch((loadError) => {
        if (!active) return;
        console.error("Failed to load TA assessment attempt details:", loadError);
        setDetailError(loadError.message || "Không thể tải chi tiết bài làm.");
        setDetailStatus("error");
      });

    return () => {
      active = false;
    };
  }, [attemptId]);

  const loadEligiblePhones = useCallback(async () => {
    setAccessStatus("loading");
    setAccessError("");

    try {
      const response = await authFetch(apiPath("ta-assessments/eligible-phones"));
      const payload = await response.json().catch(() => ({}));
      if (response.status === 403) {
        setAccessStatus("forbidden");
        return;
      }
      if (!response.ok) {
        throw new Error(payload?.message || "Không thể tải danh sách được cấp quyền.");
      }
      if (!Array.isArray(payload?.phones)) {
        throw new Error("Danh sách số điện thoại được cấp quyền không hợp lệ.");
      }

      setEligiblePhones(payload.phones);
      setAccessStatus("ready");
    } catch (loadError) {
      console.error("Failed to load TA assessment eligible phones:", loadError);
      setAccessError(loadError.message || "Không thể tải danh sách được cấp quyền.");
      setAccessStatus("error");
    }
  }, []);

  useEffect(() => {
    if (!attemptId) void loadEligiblePhones();
  }, [attemptId, loadEligiblePhones]);

  const addEligiblePhone = async (event) => {
    event.preventDefault();
    const phone = phoneInput.trim();
    if (!phone) return;

    setIsSavingAccess(true);
    setAccessError("");
    try {
      const response = await authFetch(apiPath("ta-assessments/eligible-phones"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload?.message || "Không thể cấp quyền làm bài TA.");
      }

      setEligiblePhones(payload.phones);
      setPhoneInput("");
    } catch (saveError) {
      console.error("Failed to add TA assessment eligible phone:", saveError);
      setAccessError(saveError.message || "Không thể cấp quyền làm bài TA.");
    } finally {
      setIsSavingAccess(false);
    }
  };

  const removeEligiblePhone = async (phone) => {
    setRemovingPhone(phone);
    setAccessError("");
    try {
      const response = await authFetch(
        apiPath(`ta-assessments/eligible-phones/${encodeURIComponent(phone)}`),
        { method: "DELETE" }
      );
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload?.message || "Không thể thu hồi quyền làm bài TA.");
      }

      setEligiblePhones(payload.phones);
    } catch (removeError) {
      console.error("Failed to remove TA assessment eligible phone:", removeError);
      setAccessError(removeError.message || "Không thể thu hồi quyền làm bài TA.");
    } finally {
      setRemovingPhone("");
    }
  };

  const downloadPhoneTemplate = async () => {
    setAccessError("");
    try {
      const blob = await createTaPhoneTemplate();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "TA-Assistant-Phones-Template.xlsx";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => window.URL.revokeObjectURL(url), 0);
    } catch (templateError) {
      console.error("Failed to create TA phone template:", templateError);
      setAccessError("Không thể tạo file mẫu Excel.");
    }
  };

  const importPhoneWorkbook = async (event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    setIsImportingExcel(true);
    setAccessError("");
    setImportMessage("");
    try {
      if (!/\.xlsx$/i.test(file.name)) {
        throw new Error("Vui lòng chọn file Excel định dạng .xlsx.");
      }

      const { phones, invalidRows } = await parseTaPhoneWorkbook(
        await file.arrayBuffer()
      );
      if (invalidRows.length) {
        const shownRows = invalidRows.slice(0, 15).join(", ");
        const remainingCount = invalidRows.length - 15;
        throw new Error(
          `Số điện thoại không hợp lệ ở dòng ${shownRows}${
            remainingCount > 0 ? ` và ${remainingCount} dòng khác` : ""
          }.`
        );
      }
      if (!phones.length) {
        throw new Error("File không có số điện thoại nào trong cột Phone.");
      }

      const response = await authFetch(apiPath("ta-assessments/eligible-phones"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phones }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload?.message || "Không thể nhập danh sách trợ giảng.");
      }
      if (!Array.isArray(payload?.phones)) {
        throw new Error("Phản hồi danh sách số điện thoại không hợp lệ.");
      }

      setEligiblePhones(payload.phones);
      const addedCount = Number(payload.addedCount) || 0;
      setImportMessage(
        addedCount
          ? `Đã cấp quyền cho ${addedCount} số điện thoại mới.`
          : "Danh sách đã được cấp quyền đầy đủ; không có số mới."
      );
    } catch (importError) {
      console.error("Failed to import TA phone workbook:", importError);
      setAccessError(importError.message || "Không thể nhập danh sách trợ giảng.");
    } finally {
      setIsImportingExcel(false);
    }
  };

  const hideAttempt = async (attempt) => {
    const confirmed = window.confirm(
      `Ẩn bài làm lần ${attempt.attemptNumber} của ${attempt.studentName}? Bài làm sẽ không còn xuất hiện trong danh sách, nhưng dữ liệu vẫn được giữ để đối chiếu.`
    );
    if (!confirmed) return;

    setDeletingAttemptId(attempt.id);
    setDeleteError("");
    try {
      const response = await authFetch(
        apiPath(`ta-assessments/attempts/${attempt.id}`),
        { method: "DELETE" }
      );
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload?.message || "Không thể ẩn bài làm.");
      }
      await loadResults();
    } catch (deleteAttemptError) {
      console.error("Failed to hide TA assessment attempt:", deleteAttemptError);
      setDeleteError(deleteAttemptError.message || "Không thể ẩn bài làm.");
    } finally {
      setDeletingAttemptId(null);
    }
  };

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

  if (attemptId) {
    const details = detailAttempt?.detailedResults || [];
    return (
      <>
        <AdminNavbar />
        <main className="taAssessmentResults taAssessmentResults--detail">
          <header className="taAssessmentResults__header">
            <div>
              <p className="taAssessmentResults__eyebrow">REPORTS · STAR EDU</p>
              <h1>Chi tiết bài làm TA</h1>
              {detailAttempt ? (
                <p className="taAssessmentResults__subtitle">
                  {detailAttempt.studentName} · Lần làm {detailAttempt.attemptNumber} ·{" "}
                  {formatDate(detailAttempt.submittedAt)}
                </p>
              ) : null}
            </div>
            <button
              className="taAssessmentResults__refresh"
              type="button"
              onClick={() => navigate("/admin/ta-assessment-results")}
            >
              ← Danh sách
            </button>
          </header>

          {detailStatus === "loading" ? (
            <p className="taAssessmentResults__state" role="status">
              Đang tải chi tiết bài làm...
            </p>
          ) : null}
          {detailStatus === "error" ? (
            <section
              className="taAssessmentResults__state taAssessmentResults__state--error"
              role="alert"
            >
              {detailError}
            </section>
          ) : null}
          {detailStatus === "ready" && detailAttempt ? (
            <>
              <section
                className="taAssessmentResults__summary"
                aria-label="Kết quả bài làm"
              >
                <article>
                  <span>Điểm</span>
                  <strong>
                    {detailAttempt.score}/{detailAttempt.totalQuestions}
                  </strong>
                </article>
                <article>
                  <span>Tỷ lệ đúng</span>
                  <strong>{Number(detailAttempt.percentage).toFixed(1)}%</strong>
                </article>
                <article>
                  <span>Kết quả</span>
                  <strong>{detailAttempt.passed ? "ĐẠT" : "CHƯA ĐẠT"}</strong>
                </article>
              </section>

              <section className="taAssessmentResults__panel">
                <div className="taAssessmentResults__toolbar">
                  <h2>Đối chiếu từng câu ({details.length})</h2>
                </div>
                {details.length ? (
                  <div className="taAssessmentResults__detailsGrid taAssessmentResults__detailsGrid--page">
                    {details.map((item, index) => (
                      <article
                        className={`taAssessmentResults__answer${
                          item.isCorrect
                            ? " taAssessmentResults__answer--correct"
                            : " taAssessmentResults__answer--wrong"
                        }`}
                        id={`ta-assessment-result-question-${index + 1}`}
                        key={item.questionId}
                      >
                        <span className="taAssessmentResults__answerRef">
                          Câu {item.questionNumber || index + 1} · {item.reference}
                        </span>
                        <p className="taAssessmentResults__question">{item.prompt}</p>
                        {Array.isArray(item.options) ? (
                          <ul className="taAssessmentResults__answerOptions">
                            {item.options.map((option, optionIndex) => {
                              const selected = option.id === item.selectedOptionId;
                              const correct = option.id === item.correctOptionId;
                              return (
                                <li
                                  className={`taAssessmentResults__answerOption${
                                    selected
                                      ? " taAssessmentResults__answerOption--selected"
                                      : ""
                                  }${
                                    correct
                                      ? " taAssessmentResults__answerOption--correct"
                                      : ""
                                  }`}
                                  key={option.id}
                                >
                                  <span>
                                    {String.fromCharCode(65 + optionIndex)}. {option.text}
                                  </span>
                                  {selected ? <strong>TA chọn</strong> : null}
                                  {correct ? <strong>Đáp án đúng</strong> : null}
                                </li>
                              );
                            })}
                          </ul>
                        ) : null}
                        <p>Trợ giảng chọn: {item.selectedAnswer || "Không có dữ liệu"}</p>
                        <p>Đáp án đúng: {item.correctAnswer || "Không có dữ liệu"}</p>
                        {item.explanation ? (
                          <p className="taAssessmentResults__explanation">
                            {item.explanation}
                          </p>
                        ) : null}
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="taAssessmentResults__empty" role="status">
                    Lượt làm này chưa lưu dữ liệu chi tiết câu trả lời.
                  </p>
                )}
              </section>

              {details.length ? (
                <nav
                  className="taAssessmentResults__resultNav"
                  aria-label="Đi đến câu hỏi trong bài làm"
                >
                  <div className="taAssessmentResults__resultNavInner">
                    <span>Đi đến câu</span>
                    <div className="taAssessmentResults__resultNumbers">
                      {details.map((item, index) => (
                        <a
                          className="taAssessmentResults__resultNumber"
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
              ) : null}
            </>
          ) : null}
        </main>
      </>
    );
  }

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
            onClick={() => {
              void loadResults();
              void loadEligiblePhones();
            }}
            disabled={status === "loading"}
          >
            Làm mới
          </button>
        </header>

        <section className="taAssessmentResults__accessPanel" aria-labelledby="ta-access-title">
          <div className="taAssessmentResults__accessHeader">
            <div>
              <h2 id="ta-access-title">Quyền làm bài TA</h2>
              <p>
                Chỉ tài khoản học sinh có số điện thoại trong danh sách mới thấy nút
                {" "}TA Handbook Test trên student-navbar.
              </p>
            </div>
          </div>

          {accessStatus === "loading" ? (
            <p className="taAssessmentResults__accessState" role="status">
              Đang tải danh sách được cấp quyền...
            </p>
          ) : null}
          {accessStatus === "forbidden" ? (
            <p className="taAssessmentResults__accessState">
              Chỉ admin hoặc quản lý TA mới có thể quản lý danh sách số điện thoại được cấp quyền.
            </p>
          ) : null}
          {accessStatus === "error" ? (
            <p className="taAssessmentResults__accessError" role="alert">{accessError}</p>
          ) : null}
          {accessStatus === "ready" ? (
            <>
              <form className="taAssessmentResults__accessForm" onSubmit={addEligiblePhone}>
                <label htmlFor="ta-assessment-eligible-phone">
                  Số điện thoại tài khoản trợ giảng
                </label>
                <div>
                  <input
                    id="ta-assessment-eligible-phone"
                    type="tel"
                    value={phoneInput}
                    onChange={(event) => setPhoneInput(event.target.value)}
                    placeholder="Ví dụ: 0912345678"
                    autoComplete="tel"
                    required
                  />
                  <button
                    className="taAssessmentResults__accessButton"
                    type="submit"
                    disabled={isSavingAccess}
                  >
                    {isSavingAccess ? "Đang cấp..." : "Cấp quyền"}
                  </button>
                </div>
              </form>
              <div className="taAssessmentResults__excelControls">
                <label htmlFor="ta-assessment-phone-workbook">
                  Import danh sách Excel (.xlsx)
                  <input
                    id="ta-assessment-phone-workbook"
                    type="file"
                    accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    onChange={importPhoneWorkbook}
                    disabled={isImportingExcel || isSavingAccess}
                  />
                </label>
                <button
                  className="taAssessmentResults__templateButton"
                  type="button"
                  onClick={() => void downloadPhoneTemplate()}
                  disabled={isImportingExcel}
                >
                  Tải file mẫu
                </button>
              </div>
              {importMessage ? (
                <p className="taAssessmentResults__importMessage" role="status">
                  {importMessage}
                </p>
              ) : null}
              {accessError ? (
                <p className="taAssessmentResults__accessError" role="alert">{accessError}</p>
              ) : null}
              <div className="taAssessmentResults__eligibleList">
                <h3>Số điện thoại đã được cấp quyền</h3>
                {eligiblePhones.length ? (
                  <ul>
                    {eligiblePhones.map((phone) => (
                      <li key={phone}>
                        <span>{phone}</span>
                        <button
                          className="taAssessmentResults__removeAccess"
                          type="button"
                          aria-label={`Thu hồi quyền số điện thoại ${phone}`}
                          onClick={() => void removeEligiblePhone(phone)}
                          disabled={Boolean(removingPhone)}
                        >
                          {removingPhone === phone ? "Đang thu hồi..." : "Thu hồi"}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Chưa có số điện thoại nào được cấp quyền.</p>
                )}
              </div>
            </>
          ) : null}
        </section>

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
              {deleteError ? (
                <p className="taAssessmentResults__deleteError" role="alert">
                  {deleteError}
                </p>
              ) : null}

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
                      {filteredAttempts.map((attempt) => (
                        <tr key={attempt.id}>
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
                            <div className="taAssessmentResults__rowActions">
                              <button
                                className="taAssessmentResults__detailsButton"
                                type="button"
                                onClick={() =>
                                  navigate(
                                    `/admin/ta-assessment-results/${attempt.id}`
                                  )
                                }
                              >
                                Chi tiết
                              </button>
                              <button
                                className="taAssessmentResults__deleteButton"
                                type="button"
                                onClick={() => void hideAttempt(attempt)}
                                disabled={deletingAttemptId === attempt.id}
                              >
                                {deletingAttemptId === attempt.id ? "Đang ẩn..." : "Xóa"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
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
                    onClick={() =>
                      setOffset((current) => Math.max(0, current - PAGE_SIZE))
                    }
                  >
                    Trước
                  </button>
                  <button
                    type="button"
                    disabled={offset + PAGE_SIZE >= total}
                    onClick={() => setOffset((current) => current + PAGE_SIZE)}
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
