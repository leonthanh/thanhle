import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import IeltsSentenceBuilder from "../components/IeltsSentenceBuilder";
import { SENTENCE_BANK } from "../ieltsSentenceBuilderData";

describe("IELTS Sentence Builder", () => {
  beforeEach(() => {
    window.localStorage.clear();
    jest.spyOn(window, "scrollTo").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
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
    fireEvent.click(screen.getByRole("button", { name: "💡 Hint" }));
    expect(screen.getByRole("button", { name: "💡 Hint" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "✔ Check" }));

    expect(screen.getByText("Place all the words first, then press Check.")).toBeInTheDocument();
  });

  test("checks a completed sentence and awards points", () => {
    jest.spyOn(Math, "random").mockReturnValue(0);
    render(<IeltsSentenceBuilder />);
    const expectedWords = SENTENCE_BANK[1].t.split(/\s+/);

    expectedWords.forEach((word) => {
      fireEvent.click(screen.getByRole("button", { name: `Add word ${word}` }));
    });
    fireEvent.click(screen.getByRole("button", { name: "✔ Check" }));

    expect(screen.getByRole("button", { name: "Speak I" })).toBeInTheDocument();
    expect(screen.getByLabelText("12 points")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next ▶" })).toBeInTheDocument();
  });

  test("teacher can start a custom sentence round and return to book sentences", () => {
    render(<IeltsSentenceBuilder />);

    fireEvent.click(screen.getByText("⚙ Teacher: use your own sentences"));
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
