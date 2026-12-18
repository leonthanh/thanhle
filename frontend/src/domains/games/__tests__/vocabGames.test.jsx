import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { IX_BAND_35_UNITS } from "../ixBand35Data";
import { IX_BAND_45_UNITS } from "../ixBand45Data";
import { IX_BAND_56_UNITS } from "../ixBand56Data";
import { IX_BAND_67_UNITS } from "../ixBand67Data";
import { GATEWAY_B1_UNITS } from "../gatewayB1Data";
import { MINDSET1_UNITS } from "../mindset1Data";
import { MINDSET2_UNITS } from "../mindset2Data";
import { MINDSET3_UNITS } from "../mindset3Data";
import { PREPARE1_UNITS } from "../prepare1Data";
import { PREPARE2_UNITS } from "../prepare2Data";
import { PREPARE3_UNITS } from "../prepare3Data";
import { PREPARE4_UNITS } from "../prepare4Data";
import { PREPARE5_UNITS } from "../prepare5Data";
import { ORANGE_STARTERS_UNITS } from "../orangeStartersData";
import { ORANGE_MOVERS_UNITS } from "../orangeMoversData";
import { ORANGE_FLYERS_UNITS } from "../orangeFlyersData";
import { ORANGE_KET_UNITS } from "../orangeKetData";
import { ORANGE_PET_UNITS } from "../orangePetData";
import {
  buildGapQuestion,
  buildGapRound,
  isSpellingCorrect,
  makeGap,
  toLetterTiles,
} from "../vocabGameUtils";
import VocabMatch from "../components/VocabMatch";
import GapFillQuiz from "../components/GapFillQuiz";
import SpellingScramble from "../components/SpellingScramble";
import MistakeReview from "../components/MistakeReview";
import { canEarnXp, fetchDueMistakes, logMistakes } from "../rewards/progressApi";
import { GAME_LEVELS, GAMES, getGamesForLevel } from "../gameCatalog";

jest.mock("../rewards/progressApi", () => ({
  canEarnXp: jest.fn(() => false),
  submitGameResult: jest.fn(),
  logMistakes: jest.fn(() => Promise.resolve({})),
  fetchDueMistakes: jest.fn(() => Promise.resolve({ items: [] })),
  fetchMistakeSummary: jest.fn(() => Promise.resolve({ due: 0, total: 0, mastered: 0 })),
}));

describe.each([
  ["IX Band 3.5-4.5", IX_BAND_35_UNITS, 12],
  ["IX Band 4-5", IX_BAND_45_UNITS, 10],
  ["IX Band 5-6.5", IX_BAND_56_UNITS, 8],
  ["IX Band 6.5-7.5", IX_BAND_67_UNITS, 8],
  ["Gateway B1+", GATEWAY_B1_UNITS, 10],
  ["Mindset 1", MINDSET1_UNITS, 8],
  ["Mindset 2", MINDSET2_UNITS, 8],
  ["Mindset 3", MINDSET3_UNITS, 8],
  ["Prepare 1", PREPARE1_UNITS, 20],
  ["Prepare 2", PREPARE2_UNITS, 20],
  ["Prepare 3", PREPARE3_UNITS, 20],
  ["Prepare 4", PREPARE4_UNITS, 20],
  ["Prepare 5", PREPARE5_UNITS, 20],
  ["Orange Starters", ORANGE_STARTERS_UNITS, 8],
  ["Orange Movers", ORANGE_MOVERS_UNITS, 8],
  ["Orange Flyers", ORANGE_FLYERS_UNITS, 8],
  ["Orange KET", ORANGE_KET_UNITS, 8],
  ["Orange PET", ORANGE_PET_UNITS, 8],
])("%s vocabulary data", (_label, units, unitCount) => {
  test("has the expected units with usable examples", () => {
    expect(units).toHaveLength(unitCount);
    units.forEach((unit) => {
      expect(unit.words.length).toBeGreaterThanOrEqual(10);
      const seen = new Set();
      unit.words.forEach((entry) => {
        expect(entry.vi).toBeTruthy();
        expect(entry.definition).toBeTruthy();
        expect(seen.has(entry.word)).toBe(false);
        seen.add(entry.word);
        // Câu ví dụ phải chứa đúng từ để tạo được ô trống.
        expect(makeGap(entry)).not.toBeNull();
      });
    });
  });
});

describe("global vocabulary uniqueness", () => {
  test.each([["ix35", IX_BAND_35_UNITS], ["ix45", IX_BAND_45_UNITS], ["ix56", IX_BAND_56_UNITS], ["ix67", IX_BAND_67_UNITS], ["gwb1", GATEWAY_B1_UNITS], ["ms1", MINDSET1_UNITS], ["ms2", MINDSET2_UNITS], ["ms3", MINDSET3_UNITS], ["pr1", PREPARE1_UNITS], ["pr2", PREPARE2_UNITS], ["pr3", PREPARE3_UNITS], ["pr4", PREPARE4_UNITS], ["pr5", PREPARE5_UNITS], ["ost", ORANGE_STARTERS_UNITS], ["omv", ORANGE_MOVERS_UNITS], ["ofl", ORANGE_FLYERS_UNITS], ["oke", ORANGE_KET_UNITS], ["ope", ORANGE_PET_UNITS]])(
    "no word appears in two units of %s (mistake keys must be unique)",
    (_band, units) => {
      const all = units.flatMap((unit) => unit.words.map((w) => w.word.toLowerCase()));
      expect(new Set(all).size).toBe(all.length);
    }
  );
});

describe("vocab game utils", () => {
  const words = IX_BAND_35_UNITS[0].words;

  test("gap question has the answer and 3 distractors from the unit", () => {
    const q = buildGapQuestion(words[0], words);
    expect(q.options).toHaveLength(4);
    expect(new Set(q.options).size).toBe(4);
    expect(q.options).toContain(words[0].word);
    expect(q.sentence).toContain("_____");
    expect(q.sentence.toLowerCase()).not.toContain(words[0].word.toLowerCase());
  });

  test("round has the requested size", () => {
    expect(buildGapRound(words, 10)).toHaveLength(10);
  });

  test("letter tiles never come back in original order and spelling is checked ignoring spaces", () => {
    const tiles = toLetterTiles("sibling");
    expect(tiles.map((t) => t.id)).not.toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(isSpellingCorrect("credit card", "creditcard".split(""))).toBe(true);
    expect(isSpellingCorrect("rent", "rnet".split(""))).toBe(false);
  });
});

describe("vocab games", () => {
  test("catalog lists three games under IX Band 3.5-4.5", () => {
    const games = getGamesForLevel(GAMES, "ix-band-3-5-4-5");
    expect(games.map((g) => g.id)).toEqual(
      expect.arrayContaining(["ix35-vocab-match", "ix35-gap-fill", "ix35-spelling"])
    );
  });

  test("Word Match: choose a unit and see the cards", () => {
    render(<VocabMatch />);
    fireEvent.click(screen.getByRole("button", { name: /^Unit 1 / }));
    expect(within(screen.getByLabelText("English words")).getAllByRole("button")).toHaveLength(10);
    expect(screen.getByText(/0\/10 matched/)).toBeInTheDocument();
  });

  test("Band 4-5 games use the Band 4-5 units", () => {
    render(<VocabMatch band="ix45" />);
    expect(screen.getByRole("button", { name: /^Unit 1 Great places to be/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Unit 10 Building design/ })).toBeInTheDocument();
  });

  test("catalog lists Band 4-5 games", () => {
    const ids = getGamesForLevel(GAMES, "ix-band-4-5").map((g) => g.id);
    expect(ids).toEqual(expect.arrayContaining(["ix45-vocab-match", "ix45-gap-fill", "ix45-spelling", "ielts-sentence-builder"]));
  });

  test("Band 5-6.5 games use the Band 5-6.5 units and are listed in the catalog", () => {
    render(<VocabMatch band="ix56" />);
    expect(screen.getByRole("button", { name: /^Unit 1 Starting somewhere new/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Unit 8 Fashion and design/ })).toBeInTheDocument();
    const ids = getGamesForLevel(GAMES, "ix-band-5-6-5").map((g) => g.id);
    expect(ids).toEqual(expect.arrayContaining(["ix56-vocab-match", "ix56-gap-fill", "ix56-spelling"]));
  });

  test("Band 6.5-7.5 games use the Band 6.5-7.5 units and are listed in the catalog", () => {
    render(<VocabMatch band="ix67" />);
    expect(screen.getByRole("button", { name: /^Unit 1 Getting higher qualifications/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Unit 8 Across the universe/ })).toBeInTheDocument();
    const ids = getGamesForLevel(GAMES, "ix-band-6-5-7-5").map((g) => g.id);
    expect(ids).toEqual(expect.arrayContaining(["ix67-vocab-match", "ix67-gap-fill", "ix67-spelling"]));
  });

  test("Gateway games use the Gateway units and are listed under Gateway", () => {
    render(<VocabMatch band="gwb1" />);
    expect(screen.getByRole("button", { name: /^Unit 1 Personality profile/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Unit 10 Shopping around/ })).toBeInTheDocument();
    ["gateway", "gateway-b1-plus"].forEach((level) => {
      expect(getGamesForLevel(GAMES, level).map((g) => g.id)).toEqual(["gwb1-vocab-match", "gwb1-gap-fill", "gwb1-spelling", "gwb1-grammar"]);
    });
  });

  test("Mindset 1 sits above Band 3.5-4.5 under IX and lists its games", () => {
    const ix = GAME_LEVELS.find((level) => level.id === "ix");
    const children = ix["children"].map((item) => item.id);
    expect(children.slice(0, 4)).toEqual(["ix-mindset-1", "ix-mindset-2", "ix-mindset-3", "ix-band-3-5-4-5"]);
    expect(getGamesForLevel(GAMES, "ix-mindset-1").map((g) => g.id)).toEqual(["ms1-vocab-match", "ms1-gap-fill", "ms1-spelling", "ms1-grammar"]);
    render(<VocabMatch band="ms1" />);
    expect(screen.getByRole("button", { name: /^Unit 1 Relationships/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Unit 8 Natural world/ })).toBeInTheDocument();
  });

  test("Fill the Gap: answering shows feedback and next", () => {
    render(<GapFillQuiz />);
    fireEvent.click(screen.getByRole("button", { name: /^Unit 2 / }));
    expect(screen.getByText(/Question 1\/10/)).toBeInTheDocument();
    const optionButtons = within(screen.getByRole("group", { name: "Answer choices" })).getAllByRole("button");
    expect(optionButtons).toHaveLength(4);
    fireEvent.click(optionButtons[0]);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  test("Spelling Scramble: shows clue and letter tiles", () => {
    render(<SpellingScramble />);
    fireEvent.click(screen.getByRole("button", { name: /^Unit 3 / }));
    expect(screen.getByText(/Word 1\/10/)).toBeInTheDocument();
    expect(within(screen.getByLabelText("Letters")).getAllByRole("button").length).toBeGreaterThan(2);
  });
});

describe("Mistake Review", () => {
  const renderReview = () => render(<MemoryRouter><MistakeReview /></MemoryRouter>);

  test("shows an empty state when nothing is due", async () => {
    canEarnXp.mockReturnValue(true);
    fetchDueMistakes.mockResolvedValue({ items: [] });
    renderReview();
    expect(await screen.findByText(/Nothing to review today/)).toBeInTheDocument();
  });

  test("reviews due words and logs the results", async () => {
    canEarnXp.mockReturnValue(true);
    fetchDueMistakes.mockResolvedValue({ items: [{ key: "ix35:relative", box: 0, wrongCount: 1 }] });
    renderReview();
    expect(await screen.findByText("họ hàng")).toBeInTheDocument();
    fireEvent.click(within(screen.getByRole("group", { name: "Answer choices" })).getByRole("button", { name: "relative" }));
    fireEvent.click(screen.getByRole("button", { name: /Finish/ }));
    await waitFor(() =>
      expect(logMistakes).toHaveBeenCalledWith([{ key: "ix35:relative", correct: true }])
    );
    expect(await screen.findByText("1/1 remembered")).toBeInTheDocument();
  });

  test("non-student accounts see a locked message", async () => {
    canEarnXp.mockReturnValue(false);
    renderReview();
    expect(await screen.findByText(/student account/)).toBeInTheDocument();
  });
});

describe("Mistake Review cards", () => {
  test("are hidden from the library but still exist as routes", () => {
    const reviewIds = ["ix35", "ix45", "ix56", "ix67"].map((band) => `${band}-mistake-review`);
    const visible = getGamesForLevel(GAMES, "all").map((g) => g.id);
    reviewIds.forEach((id) => {
      expect(visible).not.toContain(id);
      expect(GAMES.find((g) => g.id === id)).toBeDefined();
    });
    expect(getGamesForLevel(GAMES, "ix-band-3-5-4-5")).toHaveLength(3);
  });
});
