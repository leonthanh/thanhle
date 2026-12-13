import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import SnowyMemoryGame from "../components/SnowyMemoryGame";
import { GAMES, getGamesForLevel } from "../gameCatalog";
import { SNOWY_IMAGES, SNOWY_ROUNDS } from "../snowyMemoryData";
import { bestGrid, buildDeck, matchMessage, winnerMessage } from "../snowyMemoryUtils";
import { canEarnXp, submitGameResult } from "../rewards/progressApi";

jest.mock("../rewards/progressApi", () => ({
  canEarnXp: jest.fn(() => true),
  submitGameResult: jest.fn(() => new Promise(() => {})),
}));

// Thẻ chưa lật có tên "Card N"; lấy từ vựng từ dãy thẻ theo thứ tự xáo trộn.
const cards = () => screen.getAllByRole("button", { name: /^Card \d+$/ });

describe("Snowy Memory Game data and helpers", () => {
  test("keeps the teacher's 3 rounds, each word has a picture", () => {
    expect(SNOWY_ROUNDS.map((r) => r.words.length)).toEqual([6, 8, 5]);
    SNOWY_ROUNDS.flatMap((r) => r.words).forEach((word) => expect(SNOWY_IMAGES[word]).toBeTruthy());
  });

  test("deck has two cards per word", () => {
    const deck = buildDeck(["a", "b", "c"], () => 0.3);
    expect(deck).toHaveLength(6);
    ["a", "b", "c"].forEach((w) => expect(deck.filter((c) => c.word === w)).toHaveLength(2));
  });

  test("grid always fits the frame", () => {
    [[12, 360, 460], [16, 1100, 420], [10, 800, 500]].forEach(([n, w, h]) => {
      const { cols, size } = bestGrid(n, w, h);
      const rows = Math.ceil(n / cols);
      expect(cols * size + 12 * (cols - 1)).toBeLessThanOrEqual(w);
      expect(rows * size + 12 * (rows - 1)).toBeLessThanOrEqual(h);
    });
  });

  test("messages", () => {
    expect(matchMessage("ball")).toBe("Great! It's a ball!");
    expect(matchMessage("mom")).toBe("Great! Mom!");
    expect(winnerMessage([2, 2], [{ name: "A" }, { name: "B" }])).toMatch(/tie/);
    expect(winnerMessage([1, 3], [{ name: "A" }, { name: "B" }])).toBe("B wins!");
  });

  test("is listed under Orange Starters", () => {
    expect(getGamesForLevel(GAMES, "orange-starters").map((g) => g.id)).toContain("snowy-memory-game");
  });
});

describe("Snowy Memory Game", () => {
  afterEach(() => jest.useRealTimers());


  test("snow can be switched off", () => {
    render(<SnowyMemoryGame />);
    expect(screen.getByTestId("snow-overlay")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Snow on" }));
    expect(screen.queryByTestId("snow-overlay")).not.toBeInTheDocument();
  });

  test("a miss flips back and passes the turn; matches score and finish the round", () => {
    jest.useFakeTimers();
    jest.spyOn(Math, "random").mockReturnValue(0); // xáo trộn cố định
    const deck = buildDeck(SNOWY_ROUNDS[0].words, () => 0);
    render(<SnowyMemoryGame />);
    const slots = cards(); // giữ nguyên phần tử thẻ sau khi lật
    const isTurn = (name) => screen.getByRole("group", { name }).getAttribute("aria-current") === "true";
    expect(isTurn("Team A")).toBe(true);

    // Lật hai thẻ khác từ: sai
    const other = deck.findIndex((c) => c.word !== deck[0].word);
    fireEvent.click(slots[0]);
    fireEvent.click(slots[other]);
    expect(screen.getByRole("status")).toHaveTextContent("Try again!");
    act(() => { jest.advanceTimersByTime(1600); });
    expect(isTurn("Team B")).toBe(true);

    // Ghép đúng tất cả các cặp
    SNOWY_ROUNDS[0].words.forEach((word) => {
      deck.forEach((c, i) => { if (c.word === word) fireEvent.click(slots[i]); });
    });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(submitGameResult).toHaveBeenCalledTimes(1);
    expect(submitGameResult).toHaveBeenCalledWith(expect.objectContaining({ gameId: "snowy-memory-game", correct: 6, total: 6 }));
    expect(canEarnXp).toHaveBeenCalled();
    Math.random.mockRestore();
  });

  test("round tabs change the number of cards", () => {
    render(<SnowyMemoryGame />);
    fireEvent.click(screen.getByRole("button", { name: "2 · Home & family" }));
    expect(cards()).toHaveLength(16);
    fireEvent.click(screen.getByRole("button", { name: "3 · Shapes" }));
    expect(cards()).toHaveLength(10);
  });
});
