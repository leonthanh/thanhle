import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import GrammarBuilder from "../components/GrammarBuilder";
import { GAMES, getGamesForLevel } from "../gameCatalog";
import { PREPARE1_GRAMMAR_UNITS } from "../prepare1GrammarData";
import { PREPARE2_GRAMMAR_UNITS } from "../prepare2GrammarData";
import { PREPARE3_GRAMMAR_UNITS } from "../prepare3GrammarData";
import { PREPARE4_GRAMMAR_UNITS } from "../prepare4GrammarData";
import { PREPARE5_GRAMMAR_UNITS } from "../prepare5GrammarData";
import { ORANGE_STARTERS_GRAMMAR_UNITS } from "../orangeStartersGrammarData";
import { ORANGE_MOVERS_GRAMMAR_UNITS } from "../orangeMoversGrammarData";
import { ORANGE_FLYERS_GRAMMAR_UNITS } from "../orangeFlyersGrammarData";
import { ORANGE_KET_GRAMMAR_UNITS } from "../orangeKetGrammarData";
import { ORANGE_PET_GRAMMAR_UNITS } from "../orangePetGrammarData";
import { MINDSET1_GRAMMAR_UNITS, MINDSET2_GRAMMAR_UNITS, MINDSET3_GRAMMAR_UNITS } from "../mindsetGrammarData";

jest.mock("../rewards/progressApi", () => ({
  canEarnXp: jest.fn(() => false),
  submitGameResult: jest.fn(),
  logMistakes: jest.fn(),
}));

const BOOKS = [
  ["ms1", MINDSET1_GRAMMAR_UNITS],
  ["ms2", MINDSET2_GRAMMAR_UNITS],
  ["ms3", MINDSET3_GRAMMAR_UNITS],
];

describe("Mindset grammar data", () => {
  test.each(BOOKS)("%s has 8 units of 10 unique, well-formed sentences", (_id, units) => {
    expect(units).toHaveLength(8);
    units.forEach((unit) => expect(unit.words).toHaveLength(10));
    const sentences = units.flatMap((unit) => unit.words);
    expect(new Set(sentences.map((s) => s.text)).size).toBe(sentences.length);
    sentences.forEach((s) => {
      expect(s.text).toMatch(/^[A-Z].*[.?]$/);
      expect(s.text).not.toMatch(/\s{2,}/);
      expect(s.vi && s.point && s.tip).toBeTruthy();
    });
  });

  test.each(BOOKS)("%s is listed under its Mindset level", (id) => {
    const n = id.slice(2);
    const ids = getGamesForLevel(GAMES, `ix-mindset-${n}`).map((g) => g.id);
    expect(ids).toContain(`${id}-grammar`);
  });
});

describe("Mindset grammar game", () => {
  test("Mindset 2 plays its own sentences under its own label", () => {
    render(<GrammarBuilder gameId="ms2-grammar" band="ms1" label="Mindset for IX 2" units={MINDSET2_GRAMMAR_UNITS} />);
    expect(screen.getByText(/Mindset for IX 2/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Unit 3 The passive/ }));
    const entry = MINDSET2_GRAMMAR_UNITS[2].words.find((s) => screen.queryByText(s.vi));
    const bank = screen.getByRole("group", { name: "Word cards" });
    entry.text.split(" ").forEach((word) => fireEvent.click(within(bank).getAllByRole("button", { name: word })[0]));
    fireEvent.click(screen.getByRole("button", { name: /Check/ }));
    expect(screen.getByRole("status")).toHaveTextContent("Correct!");
    expect(screen.getByRole("status")).toHaveTextContent(entry.tip);
  });
});

describe.each([
  [1, PREPARE1_GRAMMAR_UNITS],
  [2, PREPARE2_GRAMMAR_UNITS],
  [3, PREPARE3_GRAMMAR_UNITS],
  [4, PREPARE4_GRAMMAR_UNITS],
  [5, PREPARE5_GRAMMAR_UNITS],
])("Prepare %s grammar data", (book, units) => {
  test("has 20 units of 10 unique, well-formed sentences and is listed under its book", () => {
    expect(units).toHaveLength(20);
    units.forEach((unit) => expect(unit.words).toHaveLength(10));
    const sentences = units.flatMap((unit) => unit.words);
    expect(new Set(sentences.map((s) => s.text)).size).toBe(sentences.length);
    sentences.forEach((s) => {
      expect(s.text).toMatch(/^[A-Z].*[.?]$/);
      expect(s.text).not.toMatch(/\s{2,}/);
      expect(s.vi && s.point && s.tip).toBeTruthy();
    });
    const ids = getGamesForLevel(GAMES, `prepare-${book}`).map((g) => g.id);
    expect(ids).toEqual(["vocab-match", "gap-fill", "spelling", "grammar"].map((game) => `pr${book}-${game}`));
  });
});

describe.each([
  ["ost", "starters", ORANGE_STARTERS_GRAMMAR_UNITS],
  ["omv", "movers", ORANGE_MOVERS_GRAMMAR_UNITS],
  ["ofl", "flyers", ORANGE_FLYERS_GRAMMAR_UNITS],
  ["oke", "ket", ORANGE_KET_GRAMMAR_UNITS],
  ["ope", "pet", ORANGE_PET_GRAMMAR_UNITS],
])("Orange %s grammar data", (band, sublevel, units) => {
  test("has 8 units of 10 unique, well-formed sentences and is listed under its level", () => {
    expect(units).toHaveLength(8);
    units.forEach((unit) => expect(unit.words).toHaveLength(10));
    const sentences = units.flatMap((unit) => unit.words);
    expect(new Set(sentences.map((s) => s.text)).size).toBe(sentences.length);
    sentences.forEach((s) => {
      expect(s.text).toMatch(/^[A-Z][^']*[.?]$/);
      expect(s.text).not.toMatch(/\s{2,}/);
      expect(s.vi && s.point && s.tip).toBeTruthy();
    });
    const ids = getGamesForLevel(GAMES, `orange-${sublevel}`).map((g) => g.id);
    expect(ids).toEqual(expect.arrayContaining(["vocab-match", "gap-fill", "spelling", "grammar"].map((game) => `${band}-${game}`)));
  });
});
