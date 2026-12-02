import React from "react";
import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import RewardSummary from "./RewardSummary";
import { useGameReward } from "./useGameReward";
import { canEarnXp, submitGameResult } from "./progressApi";

jest.mock("./progressApi", () => ({
  canEarnXp: jest.fn(),
  submitGameResult: jest.fn(),
}));

const reward = {
  gain: { totalXp: 30, gameXp: 30, streakBonusXp: 0, dailyCapReached: false },
  leveledUp: true,
  newBadges: [{ key: "first_game", title: "First Steps", icon: "🌱", description: "d" }],
  progress: { level: 2, xpIntoLevel: 10, xpForNextLevel: 150, currentStreak: 1 },
};

describe("game rewards", () => {
  beforeEach(() => jest.clearAllMocks());

  test("reports once per round and exposes the reward", async () => {
    canEarnXp.mockReturnValue(true);
    submitGameResult.mockResolvedValue(reward);
    const { result } = renderHook(() => useGameReward("g1"));

    await act(async () => {
      await result.current.report({ correct: 4, total: 5 });
      await result.current.report({ correct: 4, total: 5 });
    });

    expect(submitGameResult).toHaveBeenCalledTimes(1);
    expect(submitGameResult).toHaveBeenCalledWith({ gameId: "g1", correct: 4, total: 5 });
    await waitFor(() => expect(result.current.status).toBe("done"));

    act(() => result.current.reset());
    await act(async () => {
      await result.current.report({ correct: 1, total: 5 });
    });
    expect(submitGameResult).toHaveBeenCalledTimes(2);
  });

  test("teachers do not earn XP and network errors are swallowed", async () => {
    canEarnXp.mockReturnValue(false);
    const { result: teacherResult } = renderHook(() => useGameReward("g1"));
    await act(async () => teacherResult.current.report({ correct: 1, total: 1 }));
    expect(submitGameResult).not.toHaveBeenCalled();
    expect(teacherResult.current.status).toBe("skipped");

    canEarnXp.mockReturnValue(true);
    submitGameResult.mockRejectedValue(new Error("offline"));
    const { result: studentResult } = renderHook(() => useGameReward("g1"));
    await act(async () => studentResult.current.report({ correct: 1, total: 1 }));
    expect(studentResult.current.status).toBe("error");
  });

  test("summary shows XP, level up and new badges", () => {
    render(<RewardSummary reward={reward} status="done" />);
    expect(screen.getByText("+30 XP")).toBeInTheDocument();
    expect(screen.getByText(/Level up/)).toBeInTheDocument();
    expect(screen.getByText(/New badge: First Steps/)).toBeInTheDocument();
  });
});
