import React from "react";
import { render, screen } from "@testing-library/react";
import ShortMessageDisplay from "../ShortMessageDisplay";

test("turns a SharePoint share link into a direct image link", () => {
  render(
    <ShortMessageDisplay
      section={{
        images: ["https://tenant-my.sharepoint.com/:i:/g/personal/example/story.png?e=share-token"],
      }}
    />
  );

  expect(screen.getByAltText("Scene 1").getAttribute("src")).toBe(
    "https://tenant-my.sharepoint.com/:i:/g/personal/example/story.png?e=share-token&download=1"
  );
});
