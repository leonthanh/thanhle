import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import TaAssessmentResultsPage from "../TaAssessmentResultsPage";

jest.mock("../../../../shared/components/AdminNavbar", () => () => null);
jest.mock("../../../../shared/utils/api", () => ({
  apiPath: (path) => path,
  authFetch: jest.fn(),
}));
jest.mock("../taAssessmentAccessExcel", () => ({
  createTaPhoneTemplate: jest.fn(),
  parseTaPhoneWorkbook: jest.fn(),
}));

const { authFetch } = require("../../../../shared/utils/api");
const { parseTaPhoneWorkbook } = require("../taAssessmentAccessExcel");

describe("TaAssessmentResultsPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("shows full answer details to authorized report viewers", async () => {
    authFetch.mockImplementation((url) => {
      if (String(url).includes("eligible-phones")) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ phones: ["0912345678"] }),
        });
      }
      if (String(url).includes("results/3")) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            attempt: {
              id: 3,
              studentName: "Trợ giảng",
              attemptNumber: 1,
              score: 29,
              totalQuestions: 30,
              percentage: "96.7",
              passed: true,
              submittedAt: "2026-11-30T07:00:00.000Z",
              detailedResults: [
                {
                  questionId: "q1",
                  questionNumber: 1,
                  reference: "Phần 1 · 1",
                  prompt: "TA cần có mặt trước giờ học bao lâu?",
                  options: [
                    { id: "0", text: "5–10 phút" },
                    { id: "1", text: "10–15 phút" },
                  ],
                  selectedOptionId: "0",
                  correctOptionId: "1",
                  selectedAnswer: "5–10 phút",
                  correctAnswer: "10–15 phút",
                  isCorrect: false,
                  explanation: "Cần có mặt sớm để chuẩn bị lớp.",
                },
              ],
            },
          }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({
        title: "Bài kiểm tra Sổ tay Trợ giảng",
        month: "12/2026",
        total: 1,
        passedCount: 1,
        attempts: [
          {
            id: 3,
            studentName: "Trợ giảng",
            studentPhone: "0901000000",
            attemptNumber: 1,
            score: 29,
            totalQuestions: 30,
            percentage: "96.7",
            passed: true,
            submittedAt: "2026-11-30T07:00:00.000Z",
            detailedResults: [
              {
                questionId: "q1",
                reference: "Phần 1 · 1",
                prompt: "TA cần có mặt trước giờ học bao lâu?",
                options: [
                  { id: "0", text: "5–10 phút" },
                  { id: "1", text: "10–15 phút" },
                ],
                selectedOptionId: "0",
                correctOptionId: "1",
                selectedAnswer: "5–10 phút",
                correctAnswer: "10–15 phút",
                isCorrect: false,
                explanation: "Cần có mặt sớm để chuẩn bị lớp.",
              },
            ],
          },
        ],
        }),
      });
    });

    render(
      <MemoryRouter initialEntries={["/admin/ta-assessment-results"]}>
        <Routes>
          <Route
            path="/admin/ta-assessment-results"
            element={<TaAssessmentResultsPage />}
          />
          <Route
            path="/admin/ta-assessment-results/:attemptId"
            element={<TaAssessmentResultsPage />}
          />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.click(await screen.findByRole("button", { name: "Chi tiết" }));
    expect(
      await screen.findByRole("heading", { name: "Chi tiết bài làm TA" })
    ).toBeInTheDocument();
    expect(await screen.findByText("TA chọn")).toBeInTheDocument();
    expect(screen.getByText(/A\.\s*5–10 phút/)).toBeInTheDocument();
    expect(screen.getByText(/Đáp án đúng:\s*10–15 phút/)).toBeInTheDocument();
    expect(screen.getByText("Cần có mặt sớm để chuẩn bị lớp.")).toBeInTheDocument();
  });

  test("does not display report contents when the server denies access", async () => {
    authFetch.mockImplementation((url) =>
      Promise.resolve({
        ok: false,
        status: 403,
        json: async () => ({ message: "Forbidden" }),
      })
    );

    render(
      <MemoryRouter>
        <TaAssessmentResultsPage />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("không có quyền xem kết quả");
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  test("confirms soft deletion of a TA attempt and refreshes the list", async () => {
    authFetch.mockImplementation((url, options = {}) => {
      if (String(url).includes("eligible-phones")) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ phones: [] }),
        });
      }
      if (options.method === "DELETE") {
        return Promise.resolve({
          ok: true,
          json: async () => ({ deleted: true }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({
          title: "Bài kiểm tra Sổ tay Trợ giảng",
          month: "12/2026",
          total: 1,
          passedCount: 0,
          attempts: [
            {
              id: 8,
              studentName: "TA Student",
              attemptNumber: 1,
              score: 10,
              totalQuestions: 30,
              percentage: "33.3",
              passed: false,
              submittedAt: "2026-11-30T07:00:00.000Z",
              detailedResults: [],
            },
          ],
        }),
      });
    });
    const confirmSpy = jest.spyOn(window, "confirm").mockReturnValue(true);

    try {
      render(
        <MemoryRouter>
          <TaAssessmentResultsPage />
        </MemoryRouter>
      );

      fireEvent.click(await screen.findByRole("button", { name: "Xóa" }));
      await waitFor(() => {
        expect(authFetch).toHaveBeenCalledWith(
          "ta-assessments/attempts/8",
          expect.objectContaining({ method: "DELETE" })
        );
      });
      expect(confirmSpy).toHaveBeenCalledWith(
        expect.stringContaining("dữ liệu vẫn được giữ")
      );
    } finally {
      confirmSpy.mockRestore();
    }
  });

  test("allows admins to add and revoke phone-based TA access", async () => {
    const authorizedPhones = ["0912345678"];
    authFetch.mockImplementation((url, options = {}) => {
      if (String(url).includes("eligible-phones")) {
        if (options.method === "POST") {
          authorizedPhones.push("0901000000");
        } else if (options.method === "DELETE") {
          authorizedPhones.splice(authorizedPhones.indexOf("0901000000"), 1);
        }
        return Promise.resolve({
          ok: true,
          json: async () => ({ phones: [...authorizedPhones] }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({
          title: "Bài kiểm tra Sổ tay Trợ giảng",
          month: "12/2026",
          total: 0,
          passedCount: 0,
          attempts: [],
        }),
      });
    });

    render(
      <MemoryRouter>
        <TaAssessmentResultsPage />
      </MemoryRouter>
    );

    expect(await screen.findByText("0912345678")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Số điện thoại tài khoản trợ giảng"), {
      target: { value: "0901000000" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Cấp quyền" }));
    expect(await screen.findByText("0901000000")).toBeInTheDocument();
    expect(authFetch).toHaveBeenCalledWith(
      "ta-assessments/eligible-phones",
      expect.objectContaining({ method: "POST" })
    );

    fireEvent.click(screen.getByRole("button", {
      name: "Thu hồi quyền số điện thoại 0901000000",
    }));
    await waitFor(() => {
      expect(screen.queryByText("0901000000")).not.toBeInTheDocument();
    });
    expect(authFetch).toHaveBeenCalledWith(
      "ta-assessments/eligible-phones/0901000000",
      expect.objectContaining({ method: "DELETE" })
    );
  });

  test("imports TA phones from an Excel workbook in one request", async () => {
    authFetch.mockImplementation((url, options = {}) => {
      if (String(url).includes("eligible-phones")) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            phones: options.method === "POST"
              ? ["0912345678", "0901000000"]
              : ["0912345678"],
            addedCount: options.method === "POST" ? 1 : undefined,
          }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({
          title: "Bài kiểm tra Sổ tay Trợ giảng",
          month: "12/2026",
          total: 0,
          passedCount: 0,
          attempts: [],
        }),
      });
    });
    parseTaPhoneWorkbook.mockResolvedValue({
      phones: ["0901000000"],
      invalidRows: [],
    });
    const file = new File(["excel data"], "ta-phones.xlsx", {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const workbookBuffer = new ArrayBuffer(8);
    Object.defineProperty(file, "arrayBuffer", {
      value: jest.fn().mockResolvedValue(workbookBuffer),
    });

    render(
      <MemoryRouter>
        <TaAssessmentResultsPage />
      </MemoryRouter>
    );

    fireEvent.change(await screen.findByLabelText("Import danh sách Excel (.xlsx)"), {
      target: { files: [file] },
    });

    expect(await screen.findByText("Đã cấp quyền cho 1 số điện thoại mới.")).toBeInTheDocument();
    expect(parseTaPhoneWorkbook).toHaveBeenCalledWith(workbookBuffer);
    expect(authFetch).toHaveBeenCalledWith(
      "ta-assessments/eligible-phones",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ phones: ["0901000000"] }),
      })
    );
  });
});
