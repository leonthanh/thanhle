import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import PetExam, { PET_READY_TESTS } from "../components/PetExam";
import { PET_PARTS, PET_TESTS } from "../petExamData";
import { GAMES, getGamesForLevel } from "../gameCatalog";

jest.mock("../rewards/useGameReward", () => ({
  useGameReward: () => ({ reward: null, status: "idle", report: jest.fn(), reset: jest.fn() }),
}));

describe("PET exam data", () => {
  test.each(PET_TESTS)("$title is complete and uses only its own words as pictures", (exam) => {
    PET_PARTS.forEach((part) => expect(exam[part.id]).toHaveLength(part.unscored ? 4 : 5));
    PET_PARTS.filter((part) => part.id !== "gap" && part.id !== "define")
      .flatMap((part) => exam[part.id].flatMap((q) => (q.options && part.id !== "note" ? q.options : [q.picture])))
      .forEach((picture) => expect(exam.words).toContain(picture.img));
    [...exam.tick, ...exam.note, ...exam.gap, ...exam.define, ...exam.odd].forEach((q) => {
      expect(q.options[q.answer]).toBeDefined();
    });
  });

  test.each(PET_READY_TESTS)("$title has a scene for every word", (exam) => {
    exam.words.forEach((word) => expect(Object.keys(exam.art)).toContain(word));
  });

  test("is listed under Orange PET with the right number of tests", () => {
    const game = getGamesForLevel(GAMES, "orange-pet").find((g) => g.id === "pet-exam");
    expect(game.countLabel).toContain(String(PET_READY_TESTS.length));
  });
});

test("shows the words of a ready test with their pictures", () => {
  render(<PetExam />);
  fireEvent.click(screen.getByRole("button", { name: /Test 1/ }));
  expect(screen.getByRole("heading", { name: "Learn the words" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "necklace" })).toBeInTheDocument();
});
