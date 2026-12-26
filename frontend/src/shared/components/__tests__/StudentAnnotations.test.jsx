import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import StudentAnnotations from "../StudentAnnotations.jsx";

const originalGetBoundingClientRect = Range.prototype.getBoundingClientRect;
const originalGetClientRects = Range.prototype.getClientRects;

const Harness = () => {
  const containerRef = React.useRef(null);
  const layoutRef = React.useRef(null);

  return (
    <div data-testid="annotation-page-root">
      <StudentAnnotations
        containerRef={containerRef}
        layoutRef={layoutRef}
        storageKey="student-annotations:test"
        scopeKey="part-3"
        scopeLabel="Part 3"
      />
      <main ref={layoutRef} data-testid="annotation-layout-root">
        <div ref={containerRef}>Alpha beta gamma delta.</div>
      </main>
    </div>
  );
};

const selectSubstring = (container, substring) => {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  let currentNode = walker.nextNode();

  while (currentNode) {
    const index = currentNode.textContent.indexOf(substring);
    if (index >= 0) {
      const range = document.createRange();
      range.setStart(currentNode, index);
      range.setEnd(currentNode, index + substring.length);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      return;
    }

    currentNode = walker.nextNode();
  }

  throw new Error(`Unable to find substring: ${substring}`);
};

describe("StudentAnnotations", () => {
  beforeEach(() => {
    window.localStorage.clear();
    Range.prototype.getBoundingClientRect = jest.fn(() => ({
      top: 140,
      left: 220,
      right: 320,
      bottom: 164,
      width: 100,
      height: 24,
    }));
    Range.prototype.getClientRects = jest.fn(() => [{
      top: 140,
      left: 220,
      right: 320,
      bottom: 164,
      width: 100,
      height: 24,
    }]);
  });

  afterEach(() => {
    Range.prototype.getBoundingClientRect = originalGetBoundingClientRect;
    Range.prototype.getClientRects = originalGetClientRects;
  });

  test("creates notes and highlights from a text selection", async () => {
    render(<Harness />);

    const content = screen.getByText("Alpha beta gamma delta.");
    const selection = window.getSelection();

    selectSubstring(content, "beta");

    fireEvent.mouseUp(content);

    const noteButton = await screen.findByRole("button", { name: /^note$/i });
    await userEvent.click(noteButton);

    expect(screen.getByTestId("annotation-layout-root")).toHaveAttribute(
      "data-student-annotation-panel-open",
      "true"
    );
    expect(screen.getByTestId("annotation-page-root")).not.toHaveAttribute(
      "data-student-annotation-panel-open"
    );

    expect(await screen.findByLabelText("Notes panel")).toBeInTheDocument();

    const textarea = screen.getByPlaceholderText("Start typing your note");
    fireEvent.change(textarea, { target: { value: "Remember this word" } });

    await waitFor(() => {
      const stored = JSON.parse(window.localStorage.getItem("student-annotations:test"));
      expect(stored.annotations[0].noteText).toBe("Remember this word");
    });

    selectSubstring(content, "gamma");

    fireEvent.mouseUp(content);

    const highlightButton = await screen.findByRole("button", { name: /^highlight$/i });
    await userEvent.click(highlightButton);

    await waitFor(() => {
      expect(document.querySelectorAll("mark[data-student-annotation-id]")).toHaveLength(2);
    });

    expect(
      Array.from(document.querySelectorAll("mark[data-student-annotation-id]"), (mark) =>
        mark.textContent
      )
    ).toEqual(["beta", "gamma"]);

    expect(screen.getByRole("button", { name: /open notes/i })).toHaveTextContent("2");
  });

  test("highlights an extra region and follows the text when content shifts", async () => {
    const TwoRegions = ({ answer }) => {
      const passageRef = React.useRef(null);
      const questionsRef = React.useRef(null);

      return (
        <div>
          <StudentAnnotations
            containerRef={passageRef}
            storageKey="student-annotations:regions"
            scopeKey="passage:0"
            extraRegions={[{ ref: questionsRef, scopeKey: "questions:0" }]}
          />
          <div ref={passageRef}>Passage words here.</div>
          <div ref={questionsRef}>
            {answer && <span>{answer}</span>}
            <p>Question about dinosaurs.</p>
          </div>
        </div>
      );
    };
    const marks = () =>
      Array.from(
        document.querySelectorAll("mark[data-student-annotation-id]"),
        (mark) => mark.textContent
      );

    const { rerender } = render(<TwoRegions answer="" />);
    const question = screen.getByText("Question about dinosaurs.");

    selectSubstring(question, "dinosaurs");
    fireEvent.mouseUp(question);
    await userEvent.click(await screen.findByRole("button", { name: /^highlight$/i }));
    await waitFor(() => expect(marks()).toEqual(["dinosaurs"]));

    rerender(<TwoRegions answer="A dropped answer" />);
    expect(marks()).toEqual(["dinosaurs"]);
  });

  test("lets the student change the color after hovering a highlight", async () => {
    render(<Harness />);
    const content = screen.getByText("Alpha beta gamma delta.");
    const mark = () => document.querySelector("mark[data-student-annotation-id]");

    selectSubstring(content, "beta");
    fireEvent.mouseUp(content);
    await userEvent.click(await screen.findByRole("button", { name: /^highlight$/i }));
    await waitFor(() => expect(mark()).toBeInTheDocument());
    expect(screen.queryByRole("group", { name: "Highlight colors" })).not.toBeInTheDocument();

    fireEvent.mouseOver(mark());
    await userEvent.click(await screen.findByRole("button", { name: "green highlight" }));

    await waitFor(() =>
      expect(mark()).toHaveClass("student-annotation-highlight--green")
    );
    const stored = JSON.parse(window.localStorage.getItem("student-annotations:test"));
    expect(stored.annotations[0].color).toBe("green");

    fireEvent.mouseOver(mark());
    await userEvent.click(screen.getByRole("button", { name: "Remove highlight" }));
    await waitFor(() => expect(mark()).not.toBeInTheDocument());
    expect(
      JSON.parse(window.localStorage.getItem("student-annotations:test")).annotations
    ).toEqual([]);
  });
});