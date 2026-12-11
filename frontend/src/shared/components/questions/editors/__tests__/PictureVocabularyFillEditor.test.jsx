import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import PictureVocabularyFillEditor from "../PictureVocabularyFillEditor";

test("edits public image URLs and answers while previewing the example and items", () => {
  const onChange = jest.fn();
  render(
    <PictureVocabularyFillEditor
      question={{
        instruction: 'Write the correct sports, use "do/go/play".',
        example: {
          imageUrl: "https://example.com/badminton.gif",
          correctAnswer: "play badminton",
        },
        items: [
          { imageUrl: "https://example.com/snowboard.jpg", correctAnswer: "go snowboarding" },
          { imageUrl: "", correctAnswer: "" },
        ],
      }}
      onChange={onChange}
      startingNumber={11}
    />
  );

  expect(screen.getByText("Điền từ vựng theo hình - PET-PP")).toBeInTheDocument();
  expect(screen.getByLabelText("URL ảnh/GIF ví dụ")).toHaveValue("https://example.com/badminton.gif");
  expect(screen.getByLabelText("URL ảnh/GIF câu 11")).toHaveValue("https://example.com/snowboard.jpg");
  expect(screen.getByLabelText("Đáp án đúng câu 11")).toHaveValue("go snowboarding");
  expect(screen.getByText("play badminton")).toBeInTheDocument();
  const preview = screen.getByRole("region", { name: "Xem trước học sinh" });
  expect(within(preview).getAllByRole("img")).toHaveLength(2);

  fireEvent.change(screen.getByLabelText("URL ảnh/GIF câu 12"), {
    target: { value: "https://example.com/ice-hockey.gif" },
  });
  expect(onChange).toHaveBeenCalledWith(
    "items",
    [
      { imageUrl: "https://example.com/snowboard.jpg", correctAnswer: "go snowboarding" },
      { imageUrl: "https://example.com/ice-hockey.gif", correctAnswer: "" },
    ]
  );
});
