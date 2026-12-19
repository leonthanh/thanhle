import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import FlyersExam from "../components/FlyersExam";
import { FLYERS_PARTS, FLYERS_TESTS } from "../flyersExamData";
import { examQuestions } from "../startersExamData";
import { EXAM_IMAGES } from "../examImages";
import { GAMES, getGamesForLevel } from "../gameCatalog";

jest.mock("../rewards/useGameReward", () => ({
  useGameReward: () => ({ reward: null, status: "idle", report: jest.fn(), reset: jest.fn() }),
}));

describe("Flyers exam data", () => {
  test.each(FLYERS_TESTS)("$title is complete and every picture exists", (exam) => {
    FLYERS_PARTS.forEach((part) => expect(exam[part.id]).toHaveLength(part.unscored ? 4 : 5));
    const pictures = examQuestions(exam, FLYERS_PARTS)
      .filter((q) => q.part.id !== "define")
      .flatMap((q) => (q.options && q.part.id !== "note" ? q.options : [q.picture]));
    const names = pictures.flatMap(({ img, holds, than }) => [img, holds, than]).filter(Boolean);
    [...exam.words, ...names].forEach((name) => expect([name, Boolean(exam.art?.[name] || EXAM_IMAGES[name])]).toEqual([name, true]));
    [...exam.tick, ...exam.note, ...exam.define, ...exam.odd].forEach((q) => {
      expect(q.options[q.answer]).toBeDefined();
    });
    exam.note.forEach((q) => expect(new Set(q.options).size).toBe(q.options.length));
  });

  // Tranh cảnh không ghép được số lượng, vị trí hay so sánh, nên đề dùng tranh chỉ được gọi hình đơn.
  test.each(FLYERS_TESTS.filter((exam) => exam.art))("$title uses its scene pictures only", (exam) => {
    const pictures = examQuestions(exam, FLYERS_PARTS)
      .filter((q) => q.part.id !== "define")
      .flatMap((q) => (q.options && q.part.id !== "note" ? q.options : [q.picture]));
    pictures.forEach((picture) => expect(Object.keys(picture)).toEqual(["img"]));
    [...exam.words, ...pictures.map((picture) => picture.img)].forEach((name) => expect(Object.keys(exam.art)).toContain(name));
  });

  test("is listed under Orange Flyers", () => {
    expect(getGamesForLevel(GAMES, "orange-flyers").map((g) => g.id)).toContain("flyers-exam");
  });
});

describe("Flyers exam game", () => {
  test("reads a meaning, picks the word and then sees its picture", () => {
    render(<FlyersExam />);
    fireEvent.click(screen.getByRole("button", { name: /Test 1/ }));
    fireEvent.click(screen.getByRole("button", { name: /Start the test/ }));

    const questions = examQuestions(FLYERS_TESTS[0], FLYERS_PARTS);
    const firstDefine = questions.findIndex((q) => q.part.id === "define");
    questions.slice(0, firstDefine).forEach((q) => {
      const first = q.part.id === "tick" ? /^Picture A:/ : q.part.id === "note" ? q.options[0] : "Yes";
      fireEvent.click(screen.getByRole("button", { name: first }));
      fireEvent.click(screen.getByRole("button", { name: /Next/ }));
    });

    expect(screen.getByText("This person flies a plane.")).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: "pilot" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "pilot" }));
    expect(screen.getByText("Well done!")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "pilot" })).toBeInTheDocument();
  });
});
