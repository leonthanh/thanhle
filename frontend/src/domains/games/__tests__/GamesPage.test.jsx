import React, { Suspense } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import GamesPage from "../pages/GamesPage";
import { getStoredUser } from "../../../shared/utils/api";

jest.mock("../../../shared/utils/api", () => ({
  getStoredUser: jest.fn(),
}));

jest.mock("../../../shared/components/AdminNavbar", () => () => null);
jest.mock("../../../shared/components/StudentNavbar", () => () => null);

jest.mock("../rewards/progressApi", () => ({
  canEarnXp: jest.fn(() => false),
  submitGameResult: jest.fn(),
  fetchMyProgress: jest.fn(),
  fetchLeaderboard: jest.fn(),
  updateProgressSettings: jest.fn(),
  fetchMistakeSummary: jest.fn(),
}));

const renderGames = (initialPath = "/games") => render(
  <MemoryRouter initialEntries={[initialPath]}>
    <Suspense fallback={<div>Loading games</div>}>
      <Routes>
        <Route path="/games" element={<GamesPage />} />
        <Route path="/games/:gameId" element={<GamesPage />} />
      </Routes>
    </Suspense>
  </MemoryRouter>
);

describe("Games page", () => {
  beforeEach(() => {
    getStoredUser.mockReturnValue({ role: "student", name: "Student" });
  });

  test("shows the game library and filters by Orange Starter level", () => {
    renderGames();

    expect(screen.getByRole("heading", { name: "Games", level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Play Weather Memory Match" })).toHaveAttribute(
      "href",
      "/games/weather-memory-match"
    );

    const levelNav = screen.getByRole("navigation", { name: "Game levels" });
    fireEvent.click(within(levelNav).getByRole("button", { name: /Starters/ }));

    expect(screen.getByRole("heading", { name: "Orange · Starters" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Play Weather Memory Match" })).toBeInTheDocument();
  });

  test("lists and opens the IELTS Sentence Builder in IX Band 4-5", async () => {
    renderGames();
    const levelNav = screen.getByRole("navigation", { name: "Game levels" });

    fireEvent.click(within(levelNav).getByRole("button", { name: /^IX/ }));
    fireEvent.click(within(levelNav).getByRole("button", { name: /Band 4-5/ }));
    expect(screen.getByRole("heading", { name: "IX · Band 4-5" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("link", { name: "Play IELTS Sentence Builder" }));

    expect(await screen.findByRole("region", { name: "IELTS Sentence Builder game" })).toBeInTheDocument();
    expect(await screen.findByText("Complete IELTS · Units 1-10")).toBeInTheDocument();
  });

  test("shows an empty state for levels without games and opens the React game from its card", async () => {
    renderGames();
    const levelNav = screen.getByRole("navigation", { name: "Game levels" });

    fireEvent.click(within(levelNav).getByRole("button", { name: /IX/ }));
    expect(within(levelNav).getByRole("button", { name: /Band 3.5-4.5/ })).toBeInTheDocument();
    fireEvent.click(within(levelNav).getByRole("button", { name: /Band 3.5-4.5/ }));
    expect(screen.getByRole("heading", { name: "IX · Band 3.5-4.5" })).toBeInTheDocument();
    fireEvent.click(within(levelNav).getByRole("button", { name: /^Prepare/ }));
    expect(within(levelNav).getByRole("button", { name: "Prepare 1 4" })).toBeInTheDocument();
    expect(within(levelNav).queryByRole("button", { name: /Starters/ })).not.toBeInTheDocument();
    fireEvent.click(within(levelNav).getByRole("button", { name: /^Orange/ }));
    fireEvent.click(within(levelNav).getByRole("button", { name: "KET 0" }));
    expect(screen.getByRole("heading", { name: "No games here yet" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "View all games" }));
    fireEvent.click(screen.getByRole("link", { name: "Play Weather Memory Match" }));

    expect(await screen.findByRole("region", { name: "Weather Memory Match game" })).toBeInTheDocument();
  });
});
