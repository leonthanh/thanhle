import React from "react";
import { render, screen } from "@testing-library/react";
import MultipleChoicePicturesEditor from "../MultipleChoicePicturesEditor";

test("resolves shared OneDrive links for multiple choice picture previews", () => {
  const question = {
    imageOptions: [
      {
        imageUrl: "https://tenant-my.sharepoint.com/:i:/g/personal/example/option-a.jpg?e=share-token",
        text: "Option A",
      },
      { imageUrl: "", text: "" },
      { imageUrl: "", text: "" },
    ],
  };

  render(
    <MultipleChoicePicturesEditor
      question={question}
      onChange={() => {}}
    />
  );

  expect(screen.getByAltText("Option A")).toHaveAttribute(
    "src",
    "https://tenant-my.sharepoint.com/:i:/g/personal/example/option-a.jpg?e=share-token&download=1"
  );
});
