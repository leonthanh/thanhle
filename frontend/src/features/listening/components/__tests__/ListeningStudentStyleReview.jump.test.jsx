import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import ListeningStudentStyleReview from "../ListeningStudentStyleReview";

const fillPart = (start, prompt) => ({
  sections: [{ questionType: "fill", startingQuestionNumber: start }],
  questions: [{ partIndex: start === 1 ? 0 : 1, sectionIndex: 0, questionType: "fill", questionText: prompt }],
});

const first = fillPart(1, "First prompt");
const second = fillPart(2, "Second prompt");
const listeningTest = {
  partInstructions: [{ sections: first.sections }, { sections: second.sections }],
  questions: [...first.questions, ...second.questions],
};

const view = (jumpRequest) => (
  <ListeningStudentStyleReview
    test={listeningTest}
    submission={{ answers: {} }}
    details={[]}
    jumpRequest={jumpRequest}
  />
);

describe("jump to a question in the listening review", () => {
  const scroll = jest.fn();
  beforeAll(() => {
    window.HTMLElement.prototype.scrollIntoView = scroll;
  });
  beforeEach(() => scroll.mockClear());

  test("opens a collapsed part, then scrolls to the question and highlights it", () => {
    const { container, rerender } = render(view(null));
    fireEvent.click(screen.getByRole("button", { name: "Collapse All" }));
    expect(screen.queryByText("Second prompt")).not.toBeInTheDocument();

    rerender(view({ number: 2, id: 1 }));

    expect(screen.getByText("Second prompt")).toBeInTheDocument();
    expect(screen.queryByText("First prompt")).not.toBeInTheDocument();
    expect(scroll).toHaveBeenCalledTimes(1);
    expect(container.querySelector(".review-jump-target")).toHaveTextContent("Second prompt");
  });
});
