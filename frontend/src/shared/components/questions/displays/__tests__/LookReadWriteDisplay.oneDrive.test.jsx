import React from "react";
import { render, screen } from "@testing-library/react";
import LookReadWriteDisplay from "../LookReadWriteDisplay";

test("turns a SharePoint share link into a direct image link", () => {
  render(
    <LookReadWriteDisplay
      section={{ id: "p6", questions: [{ examples: [], groups: [] }] }}
      partImage="https://tenant-my.sharepoint.com/:i:/g/personal/example/street.png?e=share-token"
      renderMode="picture"
    />
  );

  expect(screen.getByAltText("Part illustration").getAttribute("src")).toBe(
    "https://tenant-my.sharepoint.com/:i:/g/personal/example/street.png?e=share-token&download=1"
  );
});
