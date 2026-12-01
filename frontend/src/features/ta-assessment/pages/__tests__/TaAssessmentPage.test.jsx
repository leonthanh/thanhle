import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import TaAssessmentPage from "../TaAssessmentPage";

jest.mock("../../../../shared/components/StudentNavbar", () => () => null);
jest.mock("../../../../shared/utils/api", () => ({
  apiPath: (path) => path,
  authFetch: jest.fn(),
  getStoredUser: jest.fn(),
  hostPath: (path) => path,
}));

const { authFetch, getStoredUser } = require("../../../../shared/utils/api");

const questionPayload = {
  assessmentCode: "ta-handbook-2026-12",
  title: "Bài kiểm tra Sổ tay Trợ giảng – Tháng 12/2026",
  month: "12/2026",
  totalQuestions: 2,
  passScore: 2,
  attemptNumber: 1,
  questions: [
    {
      id: "q1",
      reference: "Phần 1",
      prompt: "Câu hỏi một?",
      options: [
        { id: "0", text: "Đáp án A" },
        { id: "1", text: "Đáp án B" },
      ],
    },
    {
      id: "q2",
      reference: "Phần 2",
      prompt: "Câu hỏi hai?",
      options: [
        { id: "0", text: "Đáp án C" },
        { id: "1", text: "Đáp án D" },
      ],
    },
  ],
};

const response = (body, ok = true, status = 200) => ({
  ok,
  status,
  json: async () => body,
});

describe("TaAssessmentPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getStoredUser.mockReturnValue({
      id: 8,
      name: "Trợ giảng",
      role: "student",
    });
    authFetch.mockImplementation((url) =>
      Promise.resolve(
        String(url).includes("/questions")
          ? response(questionPayload)
          : response({
              attempt: {
                id: 1,
                title: questionPayload.title,
                month: questionPayload.month,
                studentName: "Trợ giảng",
                attemptNumber: 1,
                score: 2,
                totalQuestions: 2,
                percentage: 100,
                passed: true,
                submittedAt: "2026-11-30T07:00:00.000Z",
                questionResults: [
                  {
                    questionId: "q1",
                    questionNumber: 1,
                    reference: "Phần 1",
                    prompt: "Câu hỏi một?",
                    options: [
                      { id: "0", text: "Đáp án A" },
                      { id: "1", text: "Đáp án B" },
                    ],
                    selectedOptionId: "0",
                    selectedAnswer: "Đáp án A",
                  },
                  {
                    questionId: "q2",
                    questionNumber: 2,
                    reference: "Phần 2",
                    prompt: "Câu hỏi hai?",
                    options: [
                      { id: "0", text: "Đáp án C" },
                      { id: "1", text: "Đáp án D" },
                    ],
                    selectedOptionId: "0",
                    selectedAnswer: "Đáp án C",
                  },
                ],
              },
            }, true, 201)
      )
    );
  });

  test("submits selected answers and displays the saved result", async () => {
    render(
      <MemoryRouter>
        <TaAssessmentPage />
      </MemoryRouter>
    );

    fireEvent.click(await screen.findByRole("button", { name: "Bắt đầu làm bài" }));
    const firstOption = screen.getAllByRole("radio")[0];
    const firstAnswer = {
      questionId: firstOption.getAttribute("name"),
      optionId: firstOption.value,
    };
    fireEvent.click(firstOption);
    fireEvent.click(screen.getByRole("button", { name: "Tiếp →" }));
    const secondOption = screen.getAllByRole("radio")[0];
    const secondAnswer = {
      questionId: secondOption.getAttribute("name"),
      optionId: secondOption.value,
    };
    fireEvent.click(secondOption);
    fireEvent.click(screen.getByRole("button", { name: "Nộp bài" }));

    expect(
      await screen.findByRole("heading", { name: "ĐẠT – Chúc mừng anh/chị!" })
    ).toBeInTheDocument();
    expect(screen.getByText("Chi tiết câu trả lời (2)")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Đi đến câu 2" })
    ).toHaveAttribute("href", "#ta-assessment-result-question-2");
    expect(screen.queryByText(/Đáp án đúng/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Giải thích câu/)).not.toBeInTheDocument();
    expect(authFetch).toHaveBeenCalledWith(
      "ta-assessments/attempts",
      expect.objectContaining({ method: "POST" })
    );
    const submission = JSON.parse(authFetch.mock.calls.find(
      ([url]) => url === "ta-assessments/attempts"
    )[1].body);
    expect(submission.answers).toEqual(
      expect.arrayContaining([firstAnswer, secondAnswer])
    );
  });

  test("requires all questions before submitting", async () => {
    render(
      <MemoryRouter>
        <TaAssessmentPage />
      </MemoryRouter>
    );

    fireEvent.click(await screen.findByRole("button", { name: "Bắt đầu làm bài" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Nộp bài" })[0]);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Anh/chị chưa trả lời câu: 1, 2."
    );
    await waitFor(() => {
      expect(authFetch).not.toHaveBeenCalledWith(
        "ta-assessments/attempts",
        expect.anything()
      );
    });
  });

  test("flags a question and jumps directly to a numbered question", async () => {
    render(
      <MemoryRouter>
        <TaAssessmentPage />
      </MemoryRouter>
    );

    fireEvent.click(await screen.findByRole("button", { name: "Bắt đầu làm bài" }));
    fireEvent.click(screen.getByRole("button", { name: "Đánh dấu câu 1 để xem lại" }));

    expect(
      screen.getByRole("button", { name: "Câu 1, chưa trả lời, đã đánh dấu xem lại" })
    ).toBeInTheDocument();

    const firstPrompt = screen.getByRole("heading", { name: /Câu hỏi/ }).textContent;
    fireEvent.click(screen.getByRole("button", { name: "Câu 2, chưa trả lời" }));

    expect(
      screen.getByRole("button", { name: "Câu 2, chưa trả lời" })
    ).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("heading", { name: /Câu hỏi/ }).textContent).not.toBe(
      firstPrompt
    );
    expect(screen.queryByText("Phần 2")).not.toBeInTheDocument();
  });

  test("changes the question order for a new attempt even if a shuffle repeats", async () => {
    const randomSpy = jest.spyOn(Math, "random").mockReturnValue(0.99);

    try {
      render(
        <MemoryRouter>
          <TaAssessmentPage />
        </MemoryRouter>
      );

      fireEvent.click(await screen.findByRole("button", { name: "Bắt đầu làm bài" }));
      expect(
        screen.getByRole("heading", { name: "Câu hỏi hai?" })
      ).toBeInTheDocument();
    } finally {
      randomSpy.mockRestore();
    }
  });
});
