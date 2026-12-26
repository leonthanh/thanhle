import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import CambridgeStudentStyleReview from "../CambridgeStudentStyleReview";

const gatewayTest = {
  testType: "gateway-reading-writing",
  parts: [
    {
      sections: [
        {
          sectionTitle: "Fill section",
          questionType: "fill",
          questions: [
            { questionText: "First prompt", correctAnswer: "a" },
            { questionText: "Second prompt", correctAnswer: "b" },
          ],
        },
      ],
    },
  ],
};
const submission = { testType: "gateway-reading-writing", answers: {}, detailedResults: {} };

const view = (jumpRequest) => (
  <CambridgeStudentStyleReview test={gatewayTest} submission={submission} jumpRequest={jumpRequest} />
);

describe("jump to a question in the Gateway review", () => {
  const scroll = jest.fn();
  beforeAll(() => {
    window.HTMLElement.prototype.scrollIntoView = scroll;
  });
  beforeEach(() => scroll.mockClear());

  test("opens a collapsed section, then scrolls to that question only", () => {
    const { container, rerender } = render(view(null));
    fireEvent.click(screen.getByRole("button", { name: "Collapse all sections" }));
    expect(screen.queryByText("Second prompt")).not.toBeInTheDocument();

    rerender(view({ number: 2, id: 1 }));

    expect(scroll).toHaveBeenCalledTimes(1);
    const target = container.querySelector(".review-jump-target");
    expect(target).toHaveTextContent("Second prompt");
    expect(target).not.toHaveTextContent("First prompt");
  });
});
