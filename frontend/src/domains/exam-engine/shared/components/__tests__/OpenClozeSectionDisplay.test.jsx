import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { OpenClozeSectionDisplay } from "../ExamCoreSectionDisplays";

describe("OpenClozeSectionDisplay", () => {
  test("numbers blanks continuously across notes list items", () => {
    const handleAnswerChange = jest.fn();
    const notesText = [
      "<ul>",
      "<li>The festival is ______ years old this year.</li>",
      "<li>The topic is ______.</li>",
      "<li>Sheila Sparks is a famous ______.</li>",
      "<li>There will be recycled games and ______.</li>",
      "<li>The festival costs £3 for ______.</li>",
      "</ul>",
    ].join("");

    render(
      <OpenClozeSectionDisplay
        section={{
          questions: [{
            passageTitle: "Earth Festival",
            passageText: notesText,
            scoreNote: "____/5 (1 mark per answer)",
          }],
        }}
        secIdx={0}
        sectionStartNum={1}
        currentPartIndex={0}
        answers={{}}
        submitted={false}
        isDarkMode={false}
        flaggedQuestions={new Set()}
        toggleFlag={jest.fn()}
        handleAnswerChange={handleAnswerChange}
      />
    );

    expect(screen.getByText("____/5 (1 mark per answer)")).toBeInTheDocument();

    for (let number = 1; number <= 5; number += 1) {
      expect(screen.getByPlaceholderText(`(${number})`)).toHaveAttribute(
        "id",
        `question-${number}`
      );
    }

    fireEvent.change(screen.getByPlaceholderText("(5)"), {
      target: { value: "children" },
    });
    expect(handleAnswerChange).toHaveBeenCalledWith("0-0-0-4", "children");
  });

  test("keeps paragraphs between bullet headings, with their blanks", () => {
    const notesText = "<ul><li>The Film</li></ul><p>Title: \u201cA year in ___\u201d</p><p>Day it is on: Sunday</p>"
      + "<ul><li>Other things to do</li></ul><p>\u2013 use the ___ in the basement</p>";

    render(
      <OpenClozeSectionDisplay
        section={{ questions: [{ passageText: notesText }] }}
        secIdx={0}
        sectionStartNum={1}
        currentPartIndex={0}
        answers={{}}
        submitted={false}
        isDarkMode={false}
        flaggedQuestions={new Set()}
        toggleFlag={jest.fn()}
        handleAnswerChange={jest.fn()}
      />
    );

    expect(screen.getByText("Day it is on: Sunday")).toBeInTheDocument();
    expect(screen.getByText("The Film")).toBeInTheDocument();
    expect(screen.getAllByRole("textbox").map((input) => input.id)).toEqual(["question-1", "question-2"]);
  });

  test("keeps alignment and indent chosen in the notes editor", () => {
    render(
      <OpenClozeSectionDisplay
        section={{ questions: [{ passageText: '<p class="ql-align-center">Museum</p><p class="ql-indent-1">Time: ___</p>' }] }}
        secIdx={0}
        sectionStartNum={1}
        currentPartIndex={0}
        answers={{}}
        submitted={false}
        isDarkMode={false}
        flaggedQuestions={new Set()}
        toggleFlag={jest.fn()}
        handleAnswerChange={jest.fn()}
      />
    );

    expect(screen.getByText("Museum").closest(".ql-align-center")).not.toBeNull();
    expect(screen.getByText("Time:").closest(".ql-indent-1")).not.toBeNull();
  });
});
