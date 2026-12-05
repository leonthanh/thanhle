import React from "react";
import { render, screen } from "@testing-library/react";
import SentenceTransformationEditor from "../SentenceTransformationEditor";

test("Prepare mode explains PET-PP requirements and removes the keyword field", () => {
  render(
    <SentenceTransformationEditor
      question={{}}
      onChange={jest.fn()}
      prepareMode
    />
  );

  expect(screen.getByText(/Biến đổi câu - KET\/PET-PP/)).toBeInTheDocument();
  expect(screen.getByRole("note")).toHaveTextContent(/không cần từ khóa/i);
  expect(screen.getByRole("note")).toHaveTextContent(/dấu ⇨ đã được thêm sẵn/i);
  expect(screen.getByRole("note")).toHaveTextContent(/tối đa 3 từ/i);
  expect(screen.queryByText("Từ khóa (Keyword) *")).not.toBeInTheDocument();
  expect(screen.getByPlaceholderText("⇨ My bike ___ Harry's.")).toBeInTheDocument();
  expect(screen.getByRole("option", { name: "1-3 words" })).toBeInTheDocument();
  expect(screen.queryByRole("option", { name: "2-5 words" })).not.toBeInTheDocument();
});

test("non-Prepare mode keeps the keyword and wider word-limit option", () => {
  render(
    <SentenceTransformationEditor
      question={{}}
      onChange={jest.fn()}
    />
  );

  expect(screen.getByText("Từ khóa (Keyword) *")).toBeInTheDocument();
  expect(screen.getByRole("option", { name: "2-5 words" })).toBeInTheDocument();
});
