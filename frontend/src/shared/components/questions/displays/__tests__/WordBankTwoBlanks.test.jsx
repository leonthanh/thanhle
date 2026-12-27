import React, { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import WordBankAdjectiveFormationDisplay from "../WordBankAdjectiveFormationDisplay";

const section = {
  id: "0-0-0",
  questions: [{
    wordBank: ["leave", "live"],
    example: { questionText: "My sister {1} soon.", correctAnswer: "is going to leave" },
    items: [{ questionText: "{1} we {2} under the sea?", correctAnswer: "Will ... live" }],
  }],
};

const Harness = ({ onAnswer, submitted = false, initial = {} }) => {
  const [answers, setAnswers] = useState(initial);
  return (
    <WordBankAdjectiveFormationDisplay
      section={section}
      answers={answers}
      submitted={submitted}
      onAnswerChange={(key, value) => {
        onAnswer?.(key, value);
        setAnswers((current) => ({ ...current, [key]: value }));
      }}
    />
  );
};

test("two blanks are saved as one answer, after the unscored example", () => {
  const onAnswer = jest.fn();
  render(<Harness onAnswer={onAnswer} />);

  expect(screen.getByText("is going to leave")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText("Question 1, word bank answer 2"), { target: { value: "live" } });
  fireEvent.change(screen.getByLabelText("Question 1, word bank answer 1"), { target: { value: "Will" } });

  expect(onAnswer).toHaveBeenLastCalledWith("0-0-0-0", "Will ... live");
});

test("marks the two-blank answer correct regardless of case", () => {
  render(<Harness submitted initial={{ "0-0-0-0": "will ... live " }} />);

  expect(screen.getByLabelText("Question 1, word bank answer 1")).toHaveStyle({ backgroundColor: "#dcfce7" });
});
