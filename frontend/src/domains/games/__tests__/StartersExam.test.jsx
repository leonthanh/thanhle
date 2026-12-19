import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import StartersExam from "../components/StartersExam";
import { EXAM_PARTS, STARTERS_TESTS, examQuestions } from "../startersExamData";
import { EXAM_IMAGES } from "../examImages";
import { GAMES, getGamesForLevel } from "../gameCatalog";

jest.mock("../rewards/useGameReward", () => ({
  useGameReward: () => ({ reward: null, status: "idle", report: jest.fn(), reset: jest.fn() }),
}));

describe("Starters exam data", () => {
  test.each(STARTERS_TESTS)("$title has 5 questions per scored part and 4 speaking questions", (exam) => {
    EXAM_PARTS.forEach((part) => expect(exam[part.id]).toHaveLength(part.unscored ? 4 : 5));
    const pictures = examQuestions(exam).flatMap((q) => (q.part.id === "tick" ? q.options : [q.picture]));
    const names = pictures.flatMap(({ img, holds }) => [img, holds]).filter(Boolean);
    names.forEach((name) => expect(EXAM_IMAGES[name]).toBeDefined());
    [...exam.tick, ...exam.note].forEach((q) => expect(q.options[q.answer]).toBeDefined());
  });

  test("is listed under Orange Starters", () => {
    expect(getGamesForLevel(GAMES, "orange-starters").map((g) => g.id)).toContain("starters-exam");
  });
});

describe("Starters exam game", () => {
  const next = () => fireEvent.click(screen.getByRole("button", { name: /Next|See my score/ }));

  const answerCorrectly = (q) => {
    if (q.part.id === "tick") fireEvent.click(screen.getByRole("button", { name: new RegExp(`^Picture ${"ABC"[q.answer]}:`) }));
    if (q.part.id === "note") fireEvent.click(screen.getByRole("button", { name: q.options[q.answer] }));
    if (q.part.id === "yesno") fireEvent.click(screen.getByRole("button", { name: q.answer ? "Yes" : "No" }));
    if (q.part.id === "speak") fireEvent.click(screen.getByRole("button", { name: "I said it!" }));
    if (q.part.id === "spell") {
      q.word.split("").forEach((letter) => {
        fireEvent.click(screen.getAllByRole("button", { name: letter }).find((b) => !b.disabled && !b.className.includes("slot")));
      });
    }
  };

  test("playing a whole test with correct answers scores 20 / 20, speaking not counted", () => {
    render(<StartersExam />);
    fireEvent.click(screen.getByRole("button", { name: /Test 1/ }));
    fireEvent.click(screen.getByRole("button", { name: /Start the test/ }));
    examQuestions(STARTERS_TESTS[0]).forEach((q) => {
      answerCorrectly(q);
      expect(screen.getByText(q.part.id === "speak" ? "Good speaking!" : "Well done!")).toBeInTheDocument();
      next();
    });
    expect(screen.getByRole("heading", { name: "Test 1: 20 / 20" })).toBeInTheDocument();
  });

  test("a wrong answer is marked and the listening script is shown", () => {
    render(<StartersExam />);
    fireEvent.click(screen.getByRole("button", { name: /Test 1/ }));
    fireEvent.click(screen.getByRole("button", { name: /Start the test/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Picture A:/ }));
    expect(screen.getByText(/Not quite/)).toBeInTheDocument();
    expect(screen.getByText(STARTERS_TESTS[0].tick[0].say)).toBeInTheDocument();
  });
});
