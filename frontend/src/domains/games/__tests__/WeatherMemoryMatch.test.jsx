import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import WeatherMemoryMatch from "../components/WeatherMemoryMatch";

jest.mock("../rewards/progressApi", () => ({
  canEarnXp: jest.fn(() => false),
  submitGameResult: jest.fn(),
  fetchMyProgress: jest.fn(),
  fetchLeaderboard: jest.fn(),
  updateProgressSettings: jest.fn(),
  fetchMistakeSummary: jest.fn(),
}));

describe("WeatherMemoryMatch", () => {
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test("matches picture and word cards, awards a point, and keeps the team's turn", () => {
    jest.useFakeTimers();
    jest.spyOn(Math, "random").mockReturnValue(0);
    render(<WeatherMemoryMatch />);

    fireEvent.click(screen.getByRole("button", { name: "Sound on" }));
    fireEvent.click(screen.getByRole("button", { name: "Card 1, hidden" }));
    fireEvent.click(screen.getByRole("button", { name: "Card 12, hidden" }));

    act(() => {
      jest.advanceTimersByTime(600);
    });

    expect(screen.getByRole("dialog", { name: "sunny!" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    expect(screen.getByText("1", { selector: ".weather-memory__points" })).toBeInTheDocument();
    expect(screen.getByText("Team Sun", { selector: "strong" })).toBeInTheDocument();
  });

  test("restarts the game when the card mode changes", () => {
    render(<WeatherMemoryMatch />);

    fireEvent.click(screen.getByRole("button", { name: "Picture + Picture" }));

    expect(screen.getByRole("button", { name: "Picture + Picture" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByText("0", { selector: ".weather-memory__points" })).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Card 1, hidden" })).toBeInTheDocument();
  });
});
