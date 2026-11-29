import React, { Suspense } from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes } from "react-router-dom";
import { buildCoreRoutes } from "./coreRoutes";

jest.mock("../../shared/utils/api", () => ({
  getStoredUser: jest.fn(() => ({ role: "student", name: "Student" })),
}));

jest.mock("../../shared/components/AdminNavbar", () => () => null);
jest.mock("../../shared/components/StudentNavbar", () => () => null);

test("registers an authenticated games library route", async () => {
  render(
    <MemoryRouter initialEntries={["/games"]}>
      <Suspense fallback={<div>Loading page</div>}>
        <Routes>{buildCoreRoutes({ isAuthenticated: true })}</Routes>
      </Suspense>
    </MemoryRouter>
  );

  expect(await screen.findByRole("heading", { name: "Games", level: 1 })).toBeInTheDocument();
});

test("registers the IX Band 4-5 sentence builder route", async () => {
  render(
    <MemoryRouter initialEntries={["/games/ielts-sentence-builder"]}>
      <Suspense fallback={<div>Loading game</div>}>
        <Routes>{buildCoreRoutes({ isAuthenticated: true })}</Routes>
      </Suspense>
    </MemoryRouter>
  );

  expect(await screen.findByRole("heading", { name: "IELTS Sentence Builder" })).toBeInTheDocument();
});
