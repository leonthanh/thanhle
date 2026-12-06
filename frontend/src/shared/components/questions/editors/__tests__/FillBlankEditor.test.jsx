import React from "react";
import { render, screen } from "@testing-library/react";
import FillBlankEditor from "../FillBlankEditor";

test("Prepare fill editor uses shared section metadata and explains inline blanks", () => {
  render(
    <FillBlankEditor
      question={{ questionText: "Emma, did you take the photo by ___?" }}
      onChange={jest.fn()}
      testType="gateway-reading-writing"
      prepareMode
    />
  );

  expect(screen.getByPlaceholderText("VD: Emma, did you take the photo by ___?")).toBeInTheDocument();
  expect(screen.getByText(/đúng một/)).toHaveTextContent("___");
  expect(screen.queryByText("Tiêu đề mục")).not.toBeInTheDocument();
  expect(screen.queryByText("Hướng dẫn ngắn")).not.toBeInTheDocument();
  expect(screen.queryByText("Ghi chú điểm (footer)")).not.toBeInTheDocument();
});

test("Gateway reading editor keeps its question metadata fields outside Prepare", () => {
  render(
    <FillBlankEditor
      question={{}}
      onChange={jest.fn()}
      testType="gateway-reading-writing"
    />
  );

  expect(screen.getByText("Tiêu đề mục")).toBeInTheDocument();
  expect(screen.getByText("Hướng dẫn ngắn")).toBeInTheDocument();
  expect(screen.getByText("Ghi chú điểm (footer)")).toBeInTheDocument();
});
