import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ProgressPanel from "./ProgressPanel";
import {
  canEarnXp,
  fetchLeaderboard,
  fetchMistakeSummary,
  fetchMyProgress,
  updateProgressSettings,
} from "./progressApi";

jest.mock("./progressApi", () => ({
  canEarnXp: jest.fn(),
  fetchLeaderboard: jest.fn(),
  fetchMistakeSummary: jest.fn(),
  fetchMyProgress: jest.fn(),
  updateProgressSettings: jest.fn(),
}));

const me = (overrides = {}) => ({
  progress: {
    totalXp: 80, level: 2, xpIntoLevel: 30, xpForNextLevel: 150, currentStreak: 3, longestStreak: 3,
    gamesPlayed: 5, classCode: "IX35-A", showOnLeaderboard: true, activeToday: true, ...overrides,
  },
  badges: [
    { key: "first_game", title: "First Steps", description: "Finish your first game", icon: "🌱", earned: true },
    { key: "streak_7", title: "7-Day Streak", description: "Learn 7 days in a row", icon: "⚡", earned: false },
  ],
});

const board = {
  entries: [
    { rank: 1, name: "An", level: 3, xp: 200, streak: 4, isMe: false },
    { rank: 2, name: "Binh", level: 2, xp: 120, streak: 2, isMe: true },
    { rank: 3, name: "Chi", level: 2, xp: 90, streak: 1, isMe: false },
    { rank: 4, name: "Dung", level: 1, xp: 40, streak: 0, isMe: false },
  ],
  me: { rank: 2, xp: 120 },
};

const renderPanel = () => render(<MemoryRouter><ProgressPanel /></MemoryRouter>);

describe("ProgressPanel", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    canEarnXp.mockReturnValue(true);
    fetchMyProgress.mockResolvedValue(me());
    fetchLeaderboard.mockResolvedValue(board);
    fetchMistakeSummary.mockResolvedValue({ due: 4, total: 6, mastered: 2 });
    updateProgressSettings.mockResolvedValue({});
  });

  test("renders nothing for non-students", () => {
    canEarnXp.mockReturnValue(false);
    const { container } = renderPanel();
    expect(container).toBeEmptyDOMElement();
  });

  test("shows level, streak message, XP to next level and notebook call to action", async () => {
    renderPanel();
    expect(await screen.findByRole("img", { name: /Level 2, 20 percent/ })).toBeInTheDocument();
    expect(screen.getByText(/120 XP to reach Level 3/)).toBeInTheDocument();
    expect(screen.getByText(/You're on fire/)).toBeInTheDocument();
    expect(screen.getByText("4 words ready to review!")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Review Band 4-5" })).toHaveAttribute("href", "/games/ix45-mistake-review");
  });

  test("badges tell locked from earned for screen readers", async () => {
    renderPanel();
    const badges = within(await screen.findByRole("list", { name: "Badges" }));
    expect(badges.getByText(/First Steps. Earned/)).toBeInTheDocument();
    expect(badges.getByText(/Locked\. Learn 7 days in a row/)).toBeInTheDocument();
  });

  test("leaderboard shows the podium, the rest of the list and my rank", async () => {
    renderPanel();
    const podium = within(await screen.findByRole("list", { name: "Top three" }));
    expect(podium.getByText("An")).toBeInTheDocument();
    expect(podium.getByText("Binh (you)")).toBeInTheDocument();
    expect(screen.getByText("Dung")).toBeInTheDocument();
    expect(screen.getByText("You: #2 · 120 XP")).toBeInTheDocument();
  });

  test("asks for a class code when the student has none and saves it", async () => {
    fetchMyProgress.mockResolvedValue(me({ classCode: null }));
    fetchLeaderboard.mockResolvedValue({ entries: [], me: null });
    renderPanel();
    const input = await screen.findByLabelText(/Enter your class code/);
    fireEvent.change(input, { target: { value: "ix35-b" } });
    fireEvent.click(screen.getByRole("button", { name: "Join class" }));
    await waitFor(() => expect(updateProgressSettings).toHaveBeenCalledWith({ classCode: "ix35-b" }));
  });

  test("friendly empty state when nobody has XP", async () => {
    fetchLeaderboard.mockResolvedValue({ entries: [], me: null });
    renderPanel();
    expect(await screen.findByText(/Nobody has earned XP here yet/)).toBeInTheDocument();
  });
});
