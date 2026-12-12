import React from "react";
import { render, screen } from "@testing-library/react";
import ImageClozeDisplay from "../ImageClozeDisplay";

test("loads shared OneDrive links as direct URLs in image cloze bank", () => {
  render(
    <ImageClozeDisplay
      section={{
        id: "image-cloze-part-1",
        questions: [{
          passageText: "This is (1).",
          imageBank: [{
            id: "img-1",
            word: "cat",
            url: "https://tenant-my.sharepoint.com/:i:/g/personal/example/cat.jpg?e=share-token",
          }],
          answers: { "1": "img-1" },
          titleQuestion: { enabled: false, options: [] },
        }],
      }}
      startingNumber={1}
      answerKeyPrefix="image-cloze-part-1"
      onAnswerChange={() => {}}
      answers={{}}
      submitted={false}
    />
  );

  expect(screen.getByAltText("cat")).toHaveAttribute(
    "src",
    "https://tenant-my.sharepoint.com/:i:/g/personal/example/cat.jpg?e=share-token&download=1"
  );
});
