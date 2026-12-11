import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import PictureVocabularyFillDisplay from "../PictureVocabularyFillDisplay";

test("renders example and image answer fields and scores submitted answers", () => {
  const onAnswerChange = jest.fn();
  const section = {
    id: "0-2-0",
    questions: [{
      instruction: 'Write the correct sports, use "do/go/play".',
      example: {
        imageUrl: "https://example.com/badminton.gif",
        correctAnswer: "play badminton",
      },
      items: [
        { imageUrl: "https://example.com/snowboard.jpg", correctAnswer: "go snowboarding" },
        { imageUrl: "https://example.com/boxing.jpg", correctAnswer: "do boxing" },
      ],
    }],
  };
  const { rerender } = render(
    <PictureVocabularyFillDisplay
      section={section}
      startingNumber={11}
      onAnswerChange={onAnswerChange}
      answers={{}}
      submitted={false}
    />
  );

  expect(screen.getByText(section.questions[0].instruction)).toBeInTheDocument();
  expect(screen.getByText("play badminton")).toBeInTheDocument();
  expect(screen.getByLabelText("Question 11, answer")).toBeInTheDocument();
  expect(screen.getByLabelText("Question 12, answer")).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText("Question 11, answer"), {
    target: { value: "Go Snowboarding" },
  });
  expect(onAnswerChange).toHaveBeenCalledWith("0-2-0-0", "Go Snowboarding");

  rerender(
    <PictureVocabularyFillDisplay
      section={section}
      startingNumber={11}
      onAnswerChange={onAnswerChange}
      answers={{ "0-2-0-0": "go snowboarding", "0-2-0-1": "incorrect" }}
      submitted
    />
  );
  expect(screen.getByText("Correct answer:")).toHaveTextContent("do boxing");
});

test("renders Prepare question numbers as badges", () => {
  render(
    <PictureVocabularyFillDisplay
      section={{ questions: [{ items: [{ correctAnswer: "go skiing" }] }] }}
      startingNumber={25}
      onAnswerChange={jest.fn()}
      isPrepare
    />
  );

  expect(screen.getByText("25")).toHaveClass("prepare-question-number-badge");
});

test("uses a direct-download URL for public OneDrive images", () => {
  render(
    <PictureVocabularyFillDisplay
      section={{
        questions: [{
          items: [{
            imageUrl: "https://tenant-my.sharepoint.com/:i:/g/personal/example/sport.png?e=share-token",
            correctAnswer: "go skiing",
          }],
        }],
      }}
      startingNumber={25}
      onAnswerChange={jest.fn()}
      isPrepare
    />
  );

  expect(screen.getByRole("img", { name: "Question 25" })).toHaveAttribute(
    "src",
    "https://tenant-my.sharepoint.com/:i:/g/personal/example/sport.png?e=share-token&download=1"
  );
});
