import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import QuestionDisplayFactory from "../../shared/components/questions/displays/QuestionDisplayFactory";
import PrepareFillSectionPreview from "./PrepareFillSectionPreview";

test("previews a fill section with student answer fields without exposing correct answers", () => {
  render(
    <PrepareFillSectionPreview
      section={{
        id: "vocabulary-exercise-1",
        sectionTitle: "Exercise 1",
        questions: [
          { questionText: "The restaurant didn't ___ us.", correctAnswer: "charge" },
          { questionText: "The tickets are going to ___ me.", correctAnswer: "cost" },
        ],
      }}
      startingNumber={6}
      previewId="0-0"
      testType="gateway-reading-writing"
    />
  );

  expect(screen.getByRole("region", {
    name: "Xem trước giao diện học sinh: Exercise 1",
  })).toBeTruthy();
  expect(screen.getByText("6")).toBeTruthy();
  expect(screen.getByText("7")).toBeTruthy();
  expect(screen.queryByText("charge")).toBeNull();
  expect(screen.queryByText("cost")).toBeNull();

  const firstPrompt = screen.getByText(/The restaurant didn.t\s+us\./);
  const secondPrompt = screen.getByText(/The tickets are going to\s+me\./);
  const answerInputs = [
    within(firstPrompt).getByLabelText("Câu 6"),
    within(secondPrompt).getByLabelText("Câu 7"),
  ];
  fireEvent.change(answerInputs[0], { target: { value: "charge" } });
  expect(answerInputs[0].value).toBe("charge");
  expect(answerInputs[1].value).toBe("");

  fireEvent.click(screen.getByRole("button", { name: "Xóa câu trả lời thử" }));
  expect(answerInputs[0].value).toBe("");
});

test("keeps the default separate answer field for other fill question displays", () => {
  render(
    <QuestionDisplayFactory
      section={{
        id: "generic-fill",
        questions: [{ questionText: "Complete this ___ sentence." }],
      }}
      questionType="fill"
      startingNumber={1}
      onAnswerChange={jest.fn()}
      answers={{}}
      submitted={false}
    />
  );

  expect(screen.getByText("Complete this ___ sentence.")).toBeTruthy();
  expect(screen.getByPlaceholderText("Type your answer...")).toBeTruthy();
  expect(screen.queryByLabelText("Câu 1")).toBeNull();
});
