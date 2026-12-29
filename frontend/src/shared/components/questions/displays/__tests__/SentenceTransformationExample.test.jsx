import React from "react";
import { render, screen } from "@testing-library/react";
import QuestionDisplayFactory from "../QuestionDisplayFactory";

const example = { originalSentence: "Perhaps his arm is broken.", targetSentence: "His arm ___ broken.", correctAnswer: "might be" };
const renderQuestion = (props) => render(
  <QuestionDisplayFactory
    section={{ id: "0-0", questions: [{ originalSentence: "I am sure he is ill.", targetSentence: "He ___ ill." }] }}
    questionType="sentence-transformation"
    startingNumber={22}
    onAnswerChange={() => {}}
    answers={{}}
    gatewayMetadata={{ example }}
    {...props}
  />
);

test("shows the section example on later questions while taking the test", () => {
  renderQuestion({ singleQuestionMode: true, questionIndex: 1 });
  expect(screen.getByText("might be")).toBeInTheDocument();
});

test("shows the example only once on the review page", () => {
  renderQuestion({ questionIndex: 1, submitted: true });
  expect(screen.queryByText("might be")).not.toBeInTheDocument();
});
