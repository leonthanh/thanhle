import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import GrammarBuilder from "../components/GrammarBuilder";
import { GATEWAY_B1_GRAMMAR_UNITS } from "../gatewayB1GrammarData";
import { checkSentence, toWordTiles } from "../grammarUtils";

jest.mock("../rewards/progressApi", () => ({
  canEarnXp: jest.fn(() => false),
  submitGameResult: jest.fn(),
  logMistakes: jest.fn(),
}));

const sentences = GATEWAY_B1_GRAMMAR_UNITS.flatMap((unit) => unit.words);
const bank = () => screen.getByRole("group", { name: "Word cards" });

describe("Grammar Builder", () => {
  test("has 10 units of 10 unique, well-formed sentences", () => {
    expect(GATEWAY_B1_GRAMMAR_UNITS).toHaveLength(10);
    GATEWAY_B1_GRAMMAR_UNITS.forEach((unit) => expect(unit.words).toHaveLength(10));
    expect(new Set(sentences.map((s) => s.text)).size).toBe(sentences.length);
    sentences.forEach((s) => {
      expect(s.text).toMatch(/^[A-Z].*[.?]$/);
      expect(s.text).not.toMatch(/\s{2,}/);
      expect(s.vi && s.point && s.tip).toBeTruthy();
    });
  });

  test("tiles are shuffled and checking compares words by position", () => {
    expect(toWordTiles("I like tea.", () => 0.999).map((t) => t.text)).not.toEqual(["I", "like", "tea."]);
    expect(checkSentence("I like tea.", ["I", "like", "tea."]).correct).toBe(true);
    expect(checkSentence("I like tea.", ["like", "I", "tea."])).toEqual({ correct: false, wrongPositions: [0, 1] });
  });

  test("building the sentence correctly shows the grammar tip", () => {
    render(<GrammarBuilder />);
    fireEvent.click(screen.getByRole("button", { name: /^Unit 1 Present tenses/ }));
    const unit = GATEWAY_B1_GRAMMAR_UNITS[0];
    const entry = unit.words.find((s) => screen.queryByText(s.vi));
    expect(screen.getByRole("button", { name: /Check/ })).toBeDisabled();
    entry.text.split(" ").forEach((word) => {
      fireEvent.click(within(bank()).getAllByRole("button", { name: word })[0]);
    });
    fireEvent.click(screen.getByRole("button", { name: /Check/ }));
    expect(screen.getByRole("status")).toHaveTextContent("Correct!");
    expect(screen.getByRole("status")).toHaveTextContent(entry.tip);
    expect(screen.getByText(/Score 1/)).toBeInTheDocument();
  });

  test("hint places the next word and two misses offer the answer", () => {
    render(<GrammarBuilder />);
    fireEvent.click(screen.getByRole("button", { name: /^Unit 2 Past tenses/ }));
    const entry = GATEWAY_B1_GRAMMAR_UNITS[1].words.find((s) => screen.queryByText(s.vi));
    const words = entry.text.split(" ");
    fireEvent.click(screen.getByRole("button", { name: /Hint/ }));
    expect(screen.getByRole("button", { name: `Remove ${words[0]}` })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Reset/ }));
    [...words].reverse().forEach((word) => fireEvent.click(within(bank()).getAllByRole("button", { name: word })[0]));
    fireEvent.click(screen.getByRole("button", { name: /Check/ }));
    fireEvent.click(screen.getByRole("button", { name: /Check/ }));
    fireEvent.click(screen.getByRole("button", { name: "Show answer" }));
    expect(screen.getByText(entry.text)).toBeInTheDocument();
    expect(screen.getByText(/Score 0/)).toBeInTheDocument();
  });
});
