import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import MoversExam from "../components/MoversExam";
import { MOVERS_PARTS, MOVERS_TESTS } from "../moversExamData";
import { examQuestions } from "../startersExamData";
import { EXAM_IMAGES } from "../examImages";
import { GAMES, getGamesForLevel } from "../gameCatalog";

jest.mock("../rewards/useGameReward", () => ({
  useGameReward: () => ({ reward: null, status: "idle", report: jest.fn(), reset: jest.fn() }),
}));

describe("Movers exam data", () => {
  test.each(MOVERS_TESTS)("$title is complete and every picture exists", (exam) => {
    MOVERS_PARTS.forEach((part) => expect(exam[part.id]).toHaveLength(part.unscored ? 4 : 5));
    const questions = examQuestions(exam, MOVERS_PARTS);
    const pictures = questions.flatMap((q) => q.options && q.part.id !== "note" ? q.options : [q.picture]);
    const names = pictures.flatMap(({ img, holds, than }) => [img, holds, than]).filter(Boolean);
    [...exam.words, ...names].forEach((name) => expect(EXAM_IMAGES[name]).toBeDefined());
    [...exam.tick, ...exam.note, ...exam.odd].forEach((q) => expect(q.options[q.answer]).toBeDefined());
  });

  test("is listed under Orange Movers", () => {
    expect(getGamesForLevel(GAMES, "orange-movers").map((g) => g.id)).toContain("movers-exam");
  });
});

describe("Movers exam game", () => {
  test("starts with the words of the test, then finds the odd one out", () => {
    render(<MoversExam />);
    fireEvent.click(screen.getByRole("button", { name: /Test 1/ }));
    expect(screen.getByRole("heading", { name: "Learn the words" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "dolphin" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Start the test/ }));

    const questions = examQuestions(MOVERS_TESTS[0], MOVERS_PARTS);
    const firstOdd = questions.findIndex((q) => q.part.id === "odd");
    questions.slice(0, firstOdd).forEach((q) => {
      const first = q.part.id === "tick" ? /^Picture A:/ : q.part.id === "note" ? q.options[0] : "Yes";
      fireEvent.click(screen.getByRole("button", { name: first }));
      fireEvent.click(screen.getByRole("button", { name: /Next/ }));
    });

    expect(screen.getByText("Which one is different?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Picture D:/ }));
    expect(screen.getByText("Well done!")).toBeInTheDocument();
    expect(screen.getByText("The lion does not live in the sea.")).toBeInTheDocument();
  });
});
