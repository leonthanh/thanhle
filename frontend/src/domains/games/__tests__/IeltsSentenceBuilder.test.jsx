import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import IeltsSentenceBuilder, { selectFemaleEnglishVoice } from "../components/IeltsSentenceBuilder";
import { SENTENCE_BANK } from "../ieltsSentenceBuilderData";

jest.mock("../rewards/progressApi", () => ({
  canEarnXp: jest.fn(() => false),
  submitGameResult: jest.fn(),
  fetchMyProgress: jest.fn(),
  fetchLeaderboard: jest.fn(),
  updateProgressSettings: jest.fn(),
  fetchMistakeSummary: jest.fn(),
}));

describe("IELTS Sentence Builder", () => {
  beforeEach(() => {
    window.localStorage.clear();
    jest.spyOn(window, "scrollTo").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("prefers an available female English voice, then falls back to English", () => {
    const voices = [
      { name: "Male US", lang: "en-US", gender: "male" },
      { name: "Female UK", lang: "en-GB", gender: "female" },
      { name: "Female US", lang: "en-US", gender: "female" },
    ];

    expect(selectFemaleEnglishVoice(voices).name).toBe("Female US");
    expect(selectFemaleEnglishVoice([
      { name: "Male US", lang: "en-US" },
      { name: "Google US English", lang: "en-US" },
    ]).name).toBe("Google US English");
    expect(selectFemaleEnglishVoice([{ name: "English default", lang: "en-US" }]).name)
      .toBe("English default");
    expect(selectFemaleEnglishVoice([{ name: "French voice", lang: "fr-FR" }])).toBeNull();
  });

  test("loads sentence-bank units and lets the player choose a timer", () => {
    render(<IeltsSentenceBuilder />);

    expect(screen.getByRole("heading", { name: "IELTS Sentence Builder" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "All units (352 sentences)" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Unit 4 (28)" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "60s" })).toBeInTheDocument();
    expect(screen.getByText("Question 1/10")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Unit"), { target: { value: "4" } });
    expect(screen.getByText("Question 1/10")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Unit 4 (28)" }).selected).toBe(true);
  });

  test("tap adds words, Hint locks the first slot, and Check validates incomplete answers", () => {
    render(<IeltsSentenceBuilder />);

    const firstWordCard = screen.getAllByRole("button", { name: /^Add word / })[0];
    const word = firstWordCard.getAttribute("aria-label").replace("Add word ", "");
    fireEvent.click(firstWordCard);

    expect(screen.getByRole("button", { name: `Remove answer word ${word}` })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Hint" }));
    expect(screen.getByRole("button", { name: "Hint" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Check" }));

    expect(screen.getByText("Place all the words first, then press Check.")).toBeInTheDocument();
  });

  test("checks a completed sentence and awards points", () => {
    jest.spyOn(Math, "random").mockReturnValue(0);
    render(<IeltsSentenceBuilder />);
    const expectedWords = SENTENCE_BANK[1].t.split(/\s+/);

    expectedWords.forEach((word) => {
      fireEvent.click(screen.getByRole("button", { name: `Add word ${word}` }));
    });
    fireEvent.click(screen.getByRole("button", { name: "Check" }));

    expect(screen.getByRole("button", { name: "Speak I" })).toBeInTheDocument();
    expect(screen.getByLabelText("12 points")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
  });

  test("teacher can start a custom sentence round and return to book sentences", () => {
    render(<IeltsSentenceBuilder />);

    fireEvent.click(screen.getByText("Teacher: use your own sentences"));
    fireEvent.change(screen.getByLabelText("Custom sentences"), {
      target: { value: "The student reads a book." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Use these & start" }));

    expect(screen.getByText("Custom")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Unit" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Back to book sentences" }));

    expect(screen.getByRole("combobox", { name: "Unit" })).toBeEnabled();
    expect(screen.getByRole("option", { name: "All units (352 sentences)" }).selected).toBe(true);
  });
});
