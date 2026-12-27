import React from "react";
import { render, screen } from "@testing-library/react";
import CambridgeStudentStyleReview from "../CambridgeStudentStyleReview";

const question = (text) => ({
  questionType: "image-tick",
  questionText: text,
  imageOptions: [{ imageUrl: "https://school-my.sharepoint.com/:i:/g/abc?e=1" }, {}, {}],
  correctAnswer: "A",
});

const listeningTest = {
  testType: "exam-listening-v1",
  parts: [{ sections: [{ questionType: "image-tick", questions: [question("First one"), question("Second one")] }] }],
};
const submission = { testType: "exam-listening-v1", answers: {}, detailedResults: {} };

test("Prepare result page uses the Prepare colour on number and option badges", () => {
  const abcTest = {
    testType: "exam-listening-v1",
    parts: [{ sections: [{ questionType: "abc", questions: [{ questionType: "abc", questionText: "Time?", options: ["A. one", "B. two", "C. three"], correctAnswer: "A" }] }] }],
  };
  render(<CambridgeStudentStyleReview test={abcTest} submission={submission} isPrepareResultPage />);

  expect(screen.getByText("A", { exact: true })).toHaveStyle({ backgroundColor: "#c2410c" });
  expect(screen.getByText("1", { exact: true }).closest(".prepare-review")).not.toBeNull();
});

test("result page shows SharePoint pictures and the number bar changes the question", () => {
  Element.prototype.scrollIntoView = jest.fn();
  const { rerender } = render(<CambridgeStudentStyleReview test={listeningTest} submission={submission} />);

  expect(screen.getByRole("img", { name: "A" }).getAttribute("src")).toContain("download=1");
  const header = screen.getByText("First one").parentElement;
  expect(header.firstChild).toHaveTextContent("1");

  rerender(
    <CambridgeStudentStyleReview test={listeningTest} submission={submission} jumpRequest={{ number: 2, id: 1 }} />
  );
  expect(screen.getByText("Second one")).toBeInTheDocument();

  rerender(
    <CambridgeStudentStyleReview test={listeningTest} submission={submission} jumpRequest={{ number: 1, id: 2 }} />
  );
  expect(screen.getByText("First one")).toBeInTheDocument();
});
