import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import ReadingStudentStyleReview from "../ReadingStudentStyleReview";

const test_ = {
  passages: [
    {
      passageTitle: "One",
      sections: [{ questions: [{ type: "true-false-not-given", questionText: "First statement" }] }],
    },
    {
      passageTitle: "Two",
      sections: [{ questions: [{ type: "true-false-not-given", questionText: "Second statement" }] }],
    },
  ],
};

const view = (jumpRequest) => (
  <ReadingStudentStyleReview test={test_} submission={{ answers: {} }} details={[]} jumpRequest={jumpRequest} />
);

describe("jump to a question in the review", () => {
  const scroll = jest.fn();
  beforeAll(() => {
    window.HTMLElement.prototype.scrollIntoView = scroll;
  });
  beforeEach(() => scroll.mockClear());

  test("scrolls to the chosen question and highlights it", () => {
    const { container, rerender } = render(view(null));

    rerender(view({ number: 2, id: 1 }));

    expect(scroll).toHaveBeenCalledTimes(1);
    expect(container.querySelector(".review-jump-target").getAttribute("data-qnums")).toBe("2");
  });

  test("opens a collapsed passage before scrolling", () => {
    const { rerender } = render(view(null));
    fireEvent.click(screen.getByRole("button", { name: "Collapse All" }));
    expect(screen.queryByText("Second statement")).not.toBeInTheDocument();

    rerender(view({ number: 2, id: 1 }));

    expect(screen.getByText("Second statement")).toBeInTheDocument();
    expect(screen.queryByText("First statement")).not.toBeInTheDocument();
    expect(scroll).toHaveBeenCalledTimes(1);
  });
});
