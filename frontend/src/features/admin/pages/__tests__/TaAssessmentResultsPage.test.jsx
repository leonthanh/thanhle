import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import TaAssessmentResultsPage from "../TaAssessmentResultsPage";

jest.mock("../../../../shared/components/AdminNavbar", () => () => null);
jest.mock("../../../../shared/utils/api", () => ({
  apiPath: (path) => path,
  authFetch: jest.fn(),
}));

const { authFetch } = require("../../../../shared/utils/api");

describe("TaAssessmentResultsPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("shows full answer details to authorized report viewers", async () => {
    authFetch.mockResolvedValue({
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

    render(
      <MemoryRouter>
        <TaAssessmentResultsPage />
      </MemoryRouter>
    );

    expect(await screen.findAllByText("Trợ giảng")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Chi tiết" }));
    expect(screen.getByText(/Đáp án đúng:\s*10–15 phút/)).toBeInTheDocument();
    expect(screen.getByText("Cần có mặt sớm để chuẩn bị lớp.")).toBeInTheDocument();
  });

  test("does not display report contents when the server denies access", async () => {
    authFetch.mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({ message: "Forbidden" }),
    });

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
});
