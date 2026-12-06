import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import BuildAMonster from "../components/BuildAMonster";
import { GAMES, getGamesForLevel } from "../gameCatalog";
import {
  PARTS,
  askOptions,
  drawAll,
  randomCounts,
  sentenceText,
  share,
  wordFor,
  wordOptions,
  zeroCounts,
} from "../monsterLogic";

jest.mock("../monsterAudio", () => {
  const noop = () => {};
  return {
    createMonsterAudio: () => ({
      sfx: new Proxy({}, { get: () => noop }),
      prime: noop,
      startMusic: noop,
      setMuted: noop,
      setMusicOn: noop,
      cancelSpeech: noop,
      dispose: noop,
      say: () => Promise.resolve(),
    }),
  };
});

jest.mock("../rewards/progressApi", () => ({
  canEarnXp: jest.fn(() => false),
  submitGameResult: jest.fn(),
}));

describe("monster logic", () => {
  test("sentences and plurals", () => {
    expect(sentenceText(1, "ears")).toBe("I've got one ear.");
    expect(sentenceText(3, "eyes")).toBe("I've got three eyes.");
    expect(wordFor("knees", 2)).toBe("knees");
    expect(PARTS).toHaveLength(11);
  });

  test("counts are shared evenly, extra ones go first", () => {
    expect([0, 1, 2].map((i) => share(5, i, 3))).toEqual([2, 2, 1]);
    expect([0, 1].map((i) => share(1, i, 2))).toEqual([1, 0]);
  });

  test("drawing places exactly the requested number of parts", () => {
    const counts = { ...zeroCounts(), head: 3, eyes: 4, arm: 2, leg: 2, ears: 2 };
    const drawn = drawAll(counts);
    expect(drawn.head).toHaveLength(3);
    expect(drawn.eyes).toHaveLength(4);
    expect(drawn.ears).toHaveLength(2);
    expect(drawn.arm).toHaveLength(2);
    expect(drawn.leg).toHaveLength(2);
    expect(drawn.nose).toHaveLength(0);
    expect(drawAll(zeroCounts()).head).toHaveLength(0);
  });

  test("face parts without a head still draw one head, and hands without arms draw two arms", () => {
    expect(drawAll({ ...zeroCounts(), eyes: 2 }).head).toHaveLength(1);
    expect(drawAll({ ...zeroCounts(), hand: 2 }).arm).toHaveLength(2);
    expect(drawAll({ ...zeroCounts(), toes: 4 }).leg).toHaveLength(2);
  });

  test("random counts and options stay in range and always contain the right answer", () => {
    for (let i = 0; i < 50; i += 1) {
      const counts = randomCounts("eyes");
      expect(counts.eyes).toBeGreaterThanOrEqual(1);
      expect(counts.eyes).toBeLessThanOrEqual(5);
      expect(counts.head).toBeLessThanOrEqual(2);
      const options = askOptions(counts.eyes);
      expect(options).toHaveLength(4);
      expect(new Set(options).size).toBe(4);
      expect(options).toContain(counts.eyes);
      const words = wordOptions(PARTS.find((p) => p.id === "eyes"), 2).map((o) => o.word);
      expect(words).toHaveLength(4);
      expect(words).toContain("eyes");
    }
  });

  test("is listed under Orange Starters", () => {
    expect(getGamesForLevel(GAMES, "orange-starters").map((g) => g.id)).toContain("monster-body-parts");
  });
});

describe("Build a Monster game", () => {
  test("play, build mode: pick a part, choose a number, sentence appears and part is marked done", async () => {
    render(<BuildAMonster />);
    fireEvent.click(screen.getByRole("button", { name: /Play!/ }));
    fireEvent.click(screen.getByRole("button", { name: /Build a Monster/ }));
    fireEvent.click(await screen.findByRole("button", { name: "eye" }));
    expect(await screen.findByText("How many?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "three" }));
    expect(await screen.findByText("eyes")).toBeInTheDocument();
    expect(screen.getByTestId("mon-sentence")).toHaveTextContent("I’ve got three eyes.");
    // sau khi đọc xong, quay lại bảng chọn và bộ phận có huy hiệu 3
    expect(await screen.findByLabelText("3 added", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Progress" })).toHaveAttribute("aria-valuenow", "1");
    expect(screen.getByLabelText("1 stars")).toBeInTheDocument();
  });

  test("challenge mode: wrong number shakes, right number reveals the word choices", async () => {
    render(<BuildAMonster />);
    fireEvent.click(screen.getByRole("button", { name: /Play!/ }));
    fireEvent.click(screen.getByRole("button", { name: /Challenge/ }));
    expect(await screen.findByText(/How many/)).toBeInTheDocument();
    const group = () => screen.getAllByRole("button").filter((b) => ["one", "two", "three", "four", "five", "six"].includes(b.getAttribute("aria-label")));
    await waitFor(() => expect(group()).toHaveLength(4));
    // tìm đáp án đúng bằng cách thử lần lượt (mỗi lần sai chỉ lắc nút)
    let solved = false;
    for (const name of ["one", "two", "three", "four", "five", "six"]) {
      const button = screen.queryByRole("button", { name });
      if (!button) continue;
      fireEvent.click(button);
      if (await screen.findByText("Tap the missing word!", {}, { timeout: 1600 }).then(() => true, () => false)) {
        solved = true;
        break;
      }
    }
    expect(solved).toBe(true);
  }, 30000);
});
