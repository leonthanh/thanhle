import React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import ChristmasISpy from "../components/ChristmasISpy";
import { CHRISTMAS_ROUNDS } from "../christmasISpyData";
import { buildSpots, findSpot } from "../christmasISpyUtils";
import { GAMES, getGamesForLevel } from "../gameCatalog";
import { canEarnXp, submitGameResult } from "../rewards/progressApi";

jest.mock("../rewards/progressApi", () => ({
  canEarnXp: jest.fn(() => true),
  submitGameResult: jest.fn(() => new Promise(() => {})),
}));

const listButton = (name) =>
  within(screen.getByRole("list", { name: "Things to find" })).getByRole("button", { name: new RegExp(`^${name}:`) });

const findEverything = (roundIndex) => {
  CHRISTMAS_ROUNDS[roundIndex].items.forEach((item) => {
    item.spots.forEach(() => fireEvent.click(listButton(item.name)));
  });
};

describe("Christmas I-Spy Count", () => {
  afterEach(() => jest.useRealTimers());

  test("keeps all rounds, items and spots from the teacher's file", () => {
    expect(CHRISTMAS_ROUNDS.map((r) => r.items.length)).toEqual([9, 12, 14]);
    expect(CHRISTMAS_ROUNDS.map((r) => buildSpots(r).length)).toEqual([58, 25, 24]);
  });

  test("hit testing picks the smallest area and helps small fingers", () => {
    const spots = [
      { id: "big", box: [0, 0, 100, 100], round: false },
      { id: "small", box: [10, 10, 30, 30], round: true },
    ];
    expect(findSpot(spots, 20, 20).id).toBe("small");
    expect(findSpot(spots, 80, 80).id).toBe("big");
    expect(findSpot(spots, 105, 50)).toBeNull();
    expect(findSpot(spots, 105, 50, { pad: 8 }).id).toBe("big");
    expect(findSpot(spots, 105, 50, { pad: 8, found: new Set(["big"]) })).toBeNull();
  });

  test("is listed under Orange Starters", () => {
    expect(getGamesForLevel(GAMES, "orange-starters").map((g) => g.id)).toContain("christmas-i-spy");
  });

  test("snow falls by default and can be switched off", () => {
    render(<ChristmasISpy />);
    expect(screen.getByTestId("xmas-snow")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Snow on" }));
    expect(screen.queryByTestId("xmas-snow")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Snow off" })).toBeInTheDocument();
  });

  test("tapping the picture on an object counts it once", () => {
    render(<ChristmasISpy />);
    const picture = screen.getByTestId("xmas-picture");
    const round = CHRISTMAS_ROUNDS[0];
    picture.getBoundingClientRect = () => ({ left: 0, top: 0, width: round.width, height: round.height });
    const [x, y] = round.items[0].spots[0].p;
    fireEvent.click(picture, { clientX: x, clientY: y });
    fireEvent.click(picture, { clientX: x, clientY: y });
    expect(listButton(round.items[0].name)).toHaveAccessibleName(`${round.items[0].name}: 1 found`);
  });

  test("finishing a round shows the dialog, reports XP once and moves on", () => {
    jest.useFakeTimers();
    render(<ChristmasISpy />);
    findEverything(0);
    expect(screen.getByRole("dialog", { name: "Great counting!" })).toBeInTheDocument();
    expect(canEarnXp).toHaveBeenCalled();
    expect(submitGameResult).toHaveBeenCalledTimes(1);
    expect(submitGameResult).toHaveBeenCalledWith({ gameId: "christmas-i-spy", correct: 0, total: 58 });
    act(() => {
      jest.advanceTimersByTime(6100);
    });
    expect(screen.getByRole("heading", { level: 1, name: "Teddy Bear I-Spy!" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
