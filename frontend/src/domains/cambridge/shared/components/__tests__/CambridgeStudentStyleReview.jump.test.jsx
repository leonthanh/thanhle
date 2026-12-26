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

  test("jumps to a writing task using the number from the summary", () => {
    const ketTest = {
      testType: "ket-reading",
      parts: [
        {
          sections: [{ questionType: "fill", questions: [{ questionText: "First prompt" }] }],
        },
        {
          sections: [{ questionType: "short-message", questions: [{ situation: "Email your friend" }] }],
        },
      ],
    };
    const writingView = (jumpRequest) => (
      <CambridgeStudentStyleReview
        test={ketTest}
        submission={{ testType: "ket-reading", answers: {}, detailedResults: {} }}
        questionNumbers={{ "1-0-0": 2 }}
        jumpRequest={jumpRequest}
      />
    );
    const { container, rerender } = render(writingView(null));
    fireEvent.click(screen.getByRole("button", { name: "Collapse all parts" }));

    rerender(writingView({ number: 2, id: 1 }));

    expect(scroll).toHaveBeenCalledTimes(1);
    expect(container.querySelector(".review-jump-target")).toHaveTextContent("Email your friend");
  });
});
