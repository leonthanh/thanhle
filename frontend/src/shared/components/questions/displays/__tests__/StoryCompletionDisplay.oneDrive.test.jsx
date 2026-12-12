import React from "react";
import { render, screen } from "@testing-library/react";
import StoryCompletionDisplay from "../StoryCompletionDisplay";

test("loads shared OneDrive links for story illustration images", () => {
  render(
    <StoryCompletionDisplay
      section={{
        id: "story-completion-part-1",
        questions: [{
          storyImages: [
            "https://tenant-my.sharepoint.com/:i:/g/personal/example/story-1.jpg?e=share-token",
          ],
          storyTexts: ["A short story text."],
          examples: [
            { sentence: "Example 1", answer: "cat" },
            { sentence: "Example 2", answer: "dog" },
          ],
          items: [{ sentence: "Question 1", answer: "bird" }],
        }],
      }}
      startingNumber={1}
      answerKeyPrefix="story-completion-part-1"
      onAnswerChange={() => {}}
      answers={{}}
      submitted={false}
    />
  );

  expect(screen.getByAltText("story illustration 1")).toHaveAttribute(
    "src",
    "https://tenant-my.sharepoint.com/:i:/g/personal/example/story-1.jpg?e=share-token&download=1"
  );
});
